<template>
    <div class="diy-qr-container">
        <div class="canvas-box">
            <canvas id="landscape-canvas" width="500" height="400" style="width: 500px; height: 400px; display: block"></canvas>
        </div>
        <!-- 右侧预览框 -->
        <div class="preview-panel">
            <div v-for="(item, idx) in previewList" :key="idx" class="preview-box">
                <div class="preview-title">
                    <div>{{ item.label }}</div>
                    <div class="edit-btn" @click="startEdit(item.ratio)">{{ formatStatus(item.ratio) }}</div>
                </div>
                <img :src="item.src" :alt="item.label" v-if="item.src" :style="item.style" class="preview-img" />
            </div>
        </div>
    </div>
</template>

<script>
import QRCode from 'qrcode';
import { common_upload } from '@/api/modules/upload';
import { mapState } from 'vuex';
import { update_qr_code_diy, marketing_welcomeUrl } from '@/api/modules/marketing';
export default {
    props: {
        merchantId: {
            type: Number,
            default: ''
        },
        bgImgUrl: {
            type: String,
            default: ''
        },
        qrcodeUrl: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            qrImg: null,
            preview916: null,
            preview34: null,
            preview11: null,
            previewEdit: {
                '9:16': { editing: false, x: 100, y: 100, w: 180, h: 320, dragging: false, resizing: false, offsetX: 0, offsetY: 0 },
                '3:4': { editing: false, x: 120, y: 120, w: 180, h: 240, dragging: false, resizing: false, offsetX: 0, offsetY: 0 },
                '1:1': { editing: false, x: 140, y: 140, w: 180, h: 180, dragging: false, resizing: false, offsetX: 0, offsetY: 0 }
            },
            lastEditBox: {
                '9:16': null,
                '3:4': null,
                '1:1': null
            },
            activeEdit: null,
            qr: {
                x: 150,
                y: 150,
                size: 120,
                dragging: false,
                resizing: false,
                offsetX: 0,
                offsetY: 0,
                resizeDir: ''
            },
            activeInteraction: null, // 'qr' or 'edit'
            bgImgObj: null, // 缓存背景图Image对象
            qrImgObj: null, // 缓存二维码Image对象
            bgImgLoaded: false, // 背景图加载完成标志
            qrImgLoaded: false, // 二维码加载完成标志
            isUpload: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        previewList() {
            return [
                { label: '9:16', src: this.preview916, style: 'width: 120px; height: 213px;', ratio: '9:16', paramName: 'qrcodeImage9x16' },
                { label: '3:4', src: this.preview34, style: 'width: 120px; height: 160px;', ratio: '3:4', paramName: 'qrcodeImage3x4' },
                { label: '1:1', src: this.preview11, style: 'width: 120px; height: 120px;', ratio: '1:1', paramName: 'qrcodeImage1x1' }
            ];
        }
    },
    watch: {
        bgImgUrl(newVal, oldVal) {
            if (!this.bgImgObj) {
                this.bgImgObj = new window.Image();
                this.bgImgObj.crossOrigin = 'anonymous';
            }
            this.bgImgLoaded = false;
            this.bgImgObj.onload = () => {
                this.bgImgLoaded = true;
                this.drawAll();
            };
            this.bgImgObj.src = newVal;
        },
        qrImg(newVal, oldVal) {
            if (!this.qrImgObj) {
                this.qrImgObj = new window.Image();
                this.qrImgObj.crossOrigin = 'anonymous';
            }
            this.qrImgLoaded = false;
            this.qrImgObj.onload = () => {
                this.qrImgLoaded = true;
                this.drawAll();
            };
            this.qrImgObj.src = newVal;
        }
    },
    async mounted() {
        this.bgImgObj = new window.Image();
        this.bgImgObj.crossOrigin = 'anonymous';
        this.bgImgLoaded = false;
        this.bgImgObj.onload = () => {
            this.bgImgLoaded = true;
            this.drawAll();
        };
        this.bgImgObj.src = this.bgImgUrl;
        QRCode.toDataURL(this.qrcodeUrl, { width: 300, margin: 1 }, (err, url) => {
            if (!err) {
                this.qrImg = url;
                // qrImg watch会自动加载
                this.generatePreviews();
            }
        });

        // 修正canvas事件绑定
        const canvas = document.getElementById('landscape-canvas');
        if (canvas) {
            canvas.addEventListener('mousedown', this.onMouseDown);
            canvas.addEventListener('mousedown', this.onEditBoxMouseDown);
        }
        window.addEventListener('mousemove', this.onMouseMove);
        window.addEventListener('mouseup', this.onMouseUp);
        window.addEventListener('mousemove', this.onEditBoxMouseMove);
        window.addEventListener('mouseup', this.onEditBoxMouseUp);
    },
    methods: {
        onMouseDown(e) {
            if (!this.bgImgLoaded || !this.qrImgLoaded) return;
            if (this.activeEdit) return; // In edit mode, do nothing on main canvas
            const rect = document.getElementById('landscape-canvas').getBoundingClientRect();
            const canvasX = ((e.clientX - rect.left) * document.getElementById('landscape-canvas').width) / rect.width;
            const canvasY = ((e.clientY - rect.top) * document.getElementById('landscape-canvas').height) / rect.height;
            // 1. Check for QR resize handle click
            const handles = this.getQrResizeHandles();
            for (const [dir, handle] of Object.entries(handles)) {
                const dist = Math.sqrt(Math.pow(canvasX - handle.x, 2) + Math.pow(canvasY - handle.y, 2));
                if (dist <= 6) {
                    this.activeInteraction = 'qr';
                    this.qr.resizing = true;
                    this.qr.resizeDir = dir;
                    this.drawAll();
                    return;
                }
            }
            // 2. Check for QR drag
            if (canvasX >= this.qr.x && canvasX <= this.qr.x + this.qr.size && canvasY >= this.qr.y && canvasY <= this.qr.y + this.qr.size) {
                this.activeInteraction = 'qr';
                this.qr.dragging = true;
                this.qr.offsetX = canvasX - this.qr.x;
                this.qr.offsetY = canvasY - this.qr.y;
            } else {
                this.activeInteraction = null;
            }
            this.drawAll();
        },
        onMouseMove(e) {
            if (!this.bgImgLoaded || !this.qrImgLoaded) return;
            if (!this.activeInteraction) return;
            const rect = document.getElementById('landscape-canvas').getBoundingClientRect();
            const canvasX = ((e.clientX - rect.left) * document.getElementById('landscape-canvas').width) / rect.width;
            const canvasY = ((e.clientY - rect.top) * document.getElementById('landscape-canvas').height) / rect.height;
            if (this.qr.dragging) {
                this.qr.x = canvasX - this.qr.offsetX;
                this.qr.y = canvasY - this.qr.offsetY;
            } else if (this.qr.resizing) {
                this.handleQrResize(canvasX, canvasY);
            }
            this.drawAll();
        },
        onMouseUp() {
            if (this.qr.resizing || this.qr.dragging) {
                this.qr.resizing = false;
                this.qr.dragging = false;
            }
        },
        startEdit(ratio) {
            // 切换编辑状态
            const edit = this.previewEdit[ratio];
            if (!edit.editing) {
                // 只允许一个编辑
                Object.keys(this.previewEdit).forEach((r) => (this.previewEdit[r].editing = false));
                // ====== 新增：进入编辑时重置编辑框到画布中间且变大 ======
                const canvas = document.getElementById('landscape-canvas');
                if (canvas) {
                    const cW = canvas.width;
                    const cH = canvas.height;
                    // 计算比例
                    let ratioNum = 1;
                    if (ratio === '9:16') ratioNum = 9 / 16;
                    else if (ratio === '3:4') ratioNum = 3 / 4;
                    // 以画布宽高的60%为基准，保持比例
                    let boxW = cW * 0.95;
                    let boxH = boxW * (1 / ratioNum);
                    if (boxH > cH * 0.95) {
                        boxH = cH * 0.95;
                        boxW = boxH * ratioNum;
                    }
                    edit.w = boxW;
                    edit.h = boxH;
                    edit.x = (cW - boxW) / 2;
                    edit.y = (cH - boxH) / 2;
                }
                // ====== 新增结束 ======
                edit.editing = true;
                this.activeEdit = ratio;
            } else {
                // 记录编辑完成时的区域
                this.lastEditBox[ratio] = {
                    x: edit.x,
                    y: edit.y,
                    w: edit.w,
                    h: edit.h
                };
                edit.editing = false;
                this.activeEdit = null;
            }
            this.drawAll();
        },
        drawAll() {
            const canvas = document.getElementById('landscape-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (this.bgImgObj && this.bgImgLoaded) {
                ctx.drawImage(this.bgImgObj, 0, 0, canvas.width, canvas.height);
            } else {
                return;
            }
            if (this.qrImgObj && this.qrImgLoaded) {
                ctx.drawImage(this.qrImgObj, this.qr.x, this.qr.y, this.qr.size, this.qr.size);
                ctx.fillStyle = '#fff';
                ctx.strokeStyle = '#333';
                ctx.lineWidth = 1;
                ctx.fillRect(this.qr.x + this.qr.size - 10, this.qr.y + this.qr.size - 10, 12, 12);
                ctx.strokeRect(this.qr.x + this.qr.size - 10, this.qr.y + this.qr.size - 10, 12, 12);
            }
            this.drawEditBox(ctx);
            this.generatePreviews();
        },
        drawEditBox(ctx) {
            if (!this.activeEdit) return;
            const edit = this.previewEdit[this.activeEdit];
            if (!edit.editing) return;
            ctx.save();
            ctx.strokeStyle = '#409EFF';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(edit.x, edit.y, edit.w, edit.h);
            ctx.setLineDash([]);
            // 缩放手柄
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = '#409EFF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(edit.x + edit.w, edit.y + edit.h, 8, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        },
        onEditBoxMouseDown(e) {
            if (!this.activeEdit) return;
            const canvas = document.getElementById('landscape-canvas');
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const edit = this.previewEdit[this.activeEdit];
            // 判断是否点在缩放手柄
            const dx = x - (edit.x + edit.w);
            const dy = y - (edit.y + edit.h);
            if (Math.sqrt(dx * dx + dy * dy) <= 12) {
                edit.resizing = true;
                edit.offsetX = x - (edit.x + edit.w);
                edit.offsetY = y - (edit.y + edit.h);
                return;
            }
            // 判断是否点在编辑框内
            if (x >= edit.x && x <= edit.x + edit.w && y >= edit.y && y <= edit.y + edit.h) {
                edit.dragging = true;
                edit.offsetX = x - edit.x;
                edit.offsetY = y - edit.y;
            }
        },
        onEditBoxMouseMove(e) {
            if (!this.activeEdit) return;
            const canvas = document.getElementById('landscape-canvas');
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const edit = this.previewEdit[this.activeEdit];
            if (edit.resizing) {
                let newW = Math.max(40, x - edit.x - edit.offsetX);
                let newH = Math.max(40, y - edit.y - edit.offsetY);
                // 保持比例
                const ratio = this.activeEdit === '9:16' ? 9 / 16 : this.activeEdit === '3:4' ? 3 / 4 : 1;
                if (newW / newH > ratio) {
                    newW = newH * ratio;
                } else {
                    newH = newW / ratio;
                }
                edit.w = newW;
                edit.h = newH;
                this.drawAll();
                return;
            }
            if (edit.dragging) {
                edit.x = x - edit.offsetX;
                edit.y = y - edit.offsetY;
                this.drawAll();
            }
        },
        onEditBoxMouseUp() {
            if (!this.activeEdit) return;
            const edit = this.previewEdit[this.activeEdit];
            edit.dragging = false;
            edit.resizing = false;
        },
        generatePreviews() {
            const canvas = document.getElementById('landscape-canvas');
            if (!canvas) return;
            this.preview916 = this.getCroppedPreview(canvas, 9, 16, 90, 160, '9:16');
            this.preview34 = this.getCroppedPreview(canvas, 3, 4, 90, 120, '3:4');
            this.preview11 = this.getCroppedPreview(canvas, 1, 1, 90, 90, '1:1');
        },
        getCroppedPreview(canvas, wRatio, hRatio, outW, outH, ratioKey) {
            // 如果正在编辑，按编辑框区域裁剪
            const edit = this.previewEdit[ratioKey];
            if (edit && edit.editing) {
                return this.cropCanvas(canvas, edit.x, edit.y, edit.w, edit.h, outW, outH);
            }
            // 如果有上次编辑区域，优先用上次编辑区域
            const last = this.lastEditBox[ratioKey];
            if (last) {
                return this.cropCanvas(canvas, last.x, last.y, last.w, last.h, outW, outH);
            }
            // 否则居中裁剪
            let cropW = canvas.width;
            let cropH = Math.round((cropW * hRatio) / wRatio);
            let sx = 0,
                sy = 0;
            if (cropH > canvas.height) {
                cropH = canvas.height;
                cropW = Math.round((cropH * wRatio) / hRatio);
                sx = Math.floor((canvas.width - cropW) / 2);
                sy = 0;
            } else {
                sx = 0;
                sy = Math.floor((canvas.height - cropH) / 2);
            }
            // 裁剪区域不变，只是 outW、outH 变大
            return this.cropCanvas(canvas, sx, sy, cropW, cropH, outW, outH);
        },
        cropCanvas(canvas, sx, sy, sw, sh, outW, outH) {
            const off = document.createElement('canvas');
            off.width = outW;
            off.height = outH;
            const ctx = off.getContext('2d');
            ctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, outW, outH);
            return off.toDataURL('image/png');
        },
        getQrResizeHandles() {
            const { x, y, size } = this.qr;
            return {
                nw: { x, y },
                ne: { x: x + size, y },
                sw: { x, y: y + size },
                se: { x: x + size, y: y + size }
            };
        },
        handleQrResize(mouseX, mouseY) {
            let { x, y, size, resizeDir } = this.qr;
            let newX = x;
            let newY = y;
            let newSize = size;
            const minSize = 20;
            switch (resizeDir) {
                case 'se':
                    newSize = Math.max(mouseX - x, mouseY - y, minSize);
                    break;
                case 'sw':
                    newSize = Math.max(x + size - mouseX, mouseY - y, minSize);
                    newX = x + size - newSize;
                    break;
                case 'ne':
                    newSize = Math.max(mouseX - x, y + size - mouseY, minSize);
                    newY = y + size - newSize;
                    break;
                case 'nw':
                    newSize = Math.max(x + size - mouseX, y + size - mouseY, minSize);
                    newX = x + size - newSize;
                    newY = y + size - newSize;
                    break;
            }
            this.qr.x = newX;
            this.qr.y = newY;
            this.qr.size = newSize;
        },
        formatStatus(name) {
            return this.previewEdit[name].editing ? '完成' : '编辑';
        },
        confirmUpload() {
            // 检查是否有正在编辑的
            this.isUpload = true;
            const param = {
                merchantId: this.merchantId,
                qrcodeSourceImage: null,
                qrcodeImage9x16: null,
                qrcodeImage3x4: null,
                qrcodeImage1x1: null
            };
            function dataURLtoBlob(dataurl) {
                const arr = dataurl.split(',');
                const mime = arr[0].match(/:(.*?);/)[1];
                const bstr = atob(arr[1]);
                let n = bstr.length;
                const u8arr = new Uint8Array(n);
                while (n--) {
                    u8arr[n] = bstr.charCodeAt(n);
                }
                return new Blob([u8arr], { type: mime });
            }
            // 先上传bgImgUrl图片
            fetch(this.bgImgUrl)
                .then((res) => res.blob())
                .then((blob) => {
                    blob.name = 'bg.png';
                    return common_upload(blob);
                })
                .then((bgRes) => {
                    param.qrcodeSourceImage = bgRes.Location;
                    // 并行上传二维码图片
                    const ratioMap = {
                        '9:16': { w: 9, h: 16, outW: 1080, outH: 1920 },
                        '3:4': { w: 3, h: 4, outW: 1125, outH: 1500 },
                        '1:1': { w: 1, h: 1, outW: 1500, outH: 1500 }
                    };
                    const uploadPromises = this.previewList.map((item) => {
                        const { w, h, outW, outH } = ratioMap[item.ratio];
                        const bigImg = this.getCroppedPreview(document.getElementById('landscape-canvas'), w, h, outW, outH, item.ratio);
                        const blob = dataURLtoBlob(bigImg);
                        blob.name = item.label + '.png';
                        return common_upload(blob).then((res) => {
                            param[item.paramName] = res.Location;
                        });
                    });
                    return Promise.all(uploadPromises);
                })
                .then(() => {
                    this.uploadPic(param);
                });
        },
        uploadPic(param) {
            update_qr_code_diy(param).then((res) => {
                this.isUpload = false;
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.diy-qr-container {
    width: 100%;
    height: 40vh;
    display: flex;
}
.canvas-box {
    width: 60%;
}
.preview-panel {
    flex: 1;
    display: flex;
}
.preview-box {
    background: #fff;
    flex: 1;
    padding: 18px 18px 14px 18px;
    display: flex;
    flex-direction: column;
    align-items: center;
}

.preview-title {
    font-weight: bold;
    font-size: 16px;
    color: #333;
    margin-bottom: 10px;
    letter-spacing: 1px;
    display: flex;
    justify-content: space-between;
    width: 100%;
}
.preview-img {
    border-radius: 6px;
    box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
    border: 1px solid #f0f0f0;
    background: #fafbfc;
}
.edit-btn {
    margin-left: 10px;
    font-size: 14px;
    padding: 2px 10px;
    background: #fff;
    color: #409eff;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.2s, color 0.2s;
}
</style>
