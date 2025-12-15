<template>
    <div class="w-100">
        <div class="w-100 mb-12 d-flex justify-content-between align-items-center">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('kioskConfig')"></SubTitle>
            </div>
            <div class="d-flex align-items-center" style="gap: 16px">
                <b-button variant="outline-secondary" @click="handleCancel">{{ $t('cancel') }}</b-button>
                <SubmitButton variant="primary" :loading="saving" @click="handleSave">{{ $t('save') }}</SubmitButton>
            </div>
        </div>
        <div class="default-card mt-12 p-20">
            <div class="kiosk-config-container d-flex" style="gap: 40px">
                <!-- 左侧预览区域 -->
                <div class="preview-panel">
                    <div class="preview-screen">
                        <!-- 图片模式预览 -->
                        <div class="screen-content" v-if="configData.kioskMode === 1">
                            <img v-if="currentPreviewImage" :src="currentPreviewImage" alt="" class="preview-image" />
                            <img v-else-if="defaultBackgroundUrl" :src="defaultBackgroundUrl" alt="" class="preview-image" />
                            <!-- 底部遮挡条 -->
                            <div class="bottom-overlay">
                                <span class="start-text">START</span>
                            </div>
                        </div>
                        <!-- 视频模式预览 -->
                        <div class="screen-content" v-else-if="configData.kioskMode === 2">
                            <template v-if="videoFile || defaultVideoUrl">
                                <video ref="previewVideo" class="video-preview" :src="currentVideoUrl" autoplay loop muted playsinline></video>
                            </template>
                            <!-- 底部遮挡条 -->
                            <div class="bottom-overlay">
                                <span class="start-text">START</span>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- 右侧配置区域 -->
                <div class="config-panel flex-fill">
                    <!-- 首页背景 -->
                    <div class="config-section">
                        <h3 class="section-title">{{ $t('homepageBackground') }}</h3>
                        <div class="mode-selector mb-3">
                            <b-form-radio-group v-model="configData.kioskMode" class="d-flex align-items-center">
                                <b-form-radio :value="1" class="mr-4">{{ $t('imageMode') }}</b-form-radio>
                                <b-form-radio :value="2">{{ $t('videoMode') }}</b-form-radio>
                            </b-form-radio-group>
                        </div>

                        <!-- 图片模式配置 -->
                        <div v-if="configData.kioskMode === 1">
                            <p class="upload-tip">{{ $t('imageUploadTip') }}</p>
                            <div class="upload-area">
                                <!-- 隐藏的上传组件，用于处理上传和裁切 -->
                                <div class="hidden-upload">
                                    <PUpload
                                        ref="imageUpload"
                                        :file-list.sync="imageFileList"
                                        :limit="6"
                                        :limitMB="3"
                                        cropper
                                        :cropperOptions="imageCropperOptions"
                                        accept="image/jpeg,image/jpg,image/png"
                                        folder="kiosk-config"
                                    />
                                </div>
                                <!-- 统一的图片列表（支持拖拽排序和删除） -->
                                <div class="sortable-image-list">
                                    <div class="image-list-container">
                                        <draggable v-model="imageFileList" :animation="200" handle=".drag-handle" ghost-class="ghost-item" @end="onImageSortEnd" class="draggable-list">
                                            <div v-for="(item, index) in imageFileList" :key="item.url || index" class="sortable-image-item">
                                                <img :src="item.url" alt="" />
                                                <div class="item-overlay">
                                                    <feather-icon icon="MoveIcon" size="16" class="drag-handle cursor-pointer" />
                                                    <span class="item-index">{{ index + 1 }}</span>
                                                </div>
                                                <div class="item-actions">
                                                    <feather-icon icon="XIcon" size="14" class="delete-icon cursor-pointer" @click.stop="removeImage(index)" />
                                                </div>
                                            </div>
                                        </draggable>
                                        <!-- 上传按钮 -->
                                        <div v-if="imageFileList.length < 6" class="upload-button-item" @click="triggerUpload">
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M 00,10 h 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                <path d="M 10,00 v 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 视频模式配置 -->
                        <div v-if="configData.kioskMode === 2">
                            <p class="upload-tip">{{ $t('videoUploadTip') }}</p>
                            <div class="upload-area">
                                <div class="video-upload-container">
                                    <el-upload
                                        ref="videoUpload"
                                        :limit="1"
                                        action=""
                                        :file-list="videoFileList"
                                        :before-upload="beforeVideoUpload"
                                        :on-remove="handleVideoRemove"
                                        :http-request="handleVideoUpload"
                                        accept="video/mp4"
                                        list-type="picture-card"
                                        :class="['video-upload-wrapper', videoFileList.length >= 1 ? 'hide-upload-btn' : '']"
                                    >
                                        <div class="video-upload-btn">
                                            <feather-icon icon="PlusIcon" size="24" style="color: #999" />
                                        </div>
                                        <div slot="file" slot-scope="{ file }">
                                            <img v-if="file.thumbUrl" class="el-upload-list__item-thumbnail" :src="file.thumbUrl" alt="" />
                                            <div v-else class="el-upload-list__item-thumbnail video-placeholder">
                                                <feather-icon icon="VideoIcon" size="32" style="color: #999" />
                                            </div>
                                            <span class="el-upload-list__item-actions">
                                                <span class="el-upload-list__item-delete" @click="handleVideoRemove">
                                                    <i class="el-icon-delete"></i>
                                                </span>
                                            </span>
                                        </div>
                                    </el-upload>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- 图片切换速度 -->
                    <div class="config-section mt-4" v-if="configData.kioskMode === 1">
                        <h3 class="section-title">{{ $t('imageSwitchSpeed') }}</h3>
                        <div class="speed-selector">
                            <b-form-radio-group v-model="configData.kioskPicSwitchSpeed" class="d-flex align-items-center">
                                <b-form-radio :value="1" class="mr-4">{{ $t('slow') }}</b-form-radio>
                                <b-form-radio :value="2" class="mr-4">{{ $t('normal') }}</b-form-radio>
                                <b-form-radio :value="3">{{ $t('fast') }}</b-form-radio>
                            </b-form-radio-group>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import draggable from 'vuedraggable';
import { common_upload } from '@/api/modules/upload';
import { getStationScreenUpload, saveStationScreenUpload } from '@/api/modules/storeManagement';
import { mapState } from 'vuex';

export default {
    name: 'KioskConfig',
    components: {
        draggable
    },
    data() {
        return {
            form: {},
            saving: false,
            configData: {
                kioskMode: 1, // 1 or 2
                kioskPicSwitchSpeed: 2 // slow-1, normal-2, fast-3
            },
            imageFileList: [],
            videoFileList: [],
            videoFile: null,
            currentPreviewIndex: 0,
            rotationTimer: null,
            // 默认背景图片URL（需要从配置或API获取）
            defaultBackgroundUrl: '',
            defaultVideoUrl: '',
            // 图片裁切配置（9:16比例）
            imageCropperOptions: {
                centerBox: true,
                fixed: true,
                fixedNumber: [9, 16],
                infoTrue: true,
                full: true
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        currentPreviewImage() {
            if (this.imageFileList.length > 0 && this.imageFileList[this.currentPreviewIndex]) {
                return this.imageFileList[this.currentPreviewIndex].url;
            }
            // 未配置时使用默认背景
            return this.defaultBackgroundUrl;
        },
        currentVideoUrl() {
            if (this.videoFile && this.videoFile.url) {
                return this.videoFile.url;
            }
            return this.defaultVideoUrl;
        }
    },
    watch: {
        imageFileList: {
            handler() {
                if (this.imageFileList.length > 1) {
                    this.startImageRotation();
                } else {
                    this.stopImageRotation();
                    this.currentPreviewIndex = 0;
                }
            },
            immediate: true
        },
        'configData.kioskPicSwitchSpeed'() {
            this.startImageRotation();
        },
        'configData.kioskMode'(newVal) {
            if (newVal === 2) {
                this.stopImageRotation();
            } else {
                this.startImageRotation();
            }
        },
        currentVideoUrl(newUrl, oldUrl) {
            // 视频URL变化时，重新加载并播放（只在URL真正变化时）
            if (newUrl && newUrl !== oldUrl && this.configData.kioskMode === 2) {
                this.$nextTick(() => {
                    this.playVideo();
                });
            }
        }
    },
    mounted() {
        this.loadConfig();
    },
    beforeDestroy() {
        this.stopImageRotation();
    },
    methods: {
        async loadConfig() {
            try {
                const merchantId = this.merchantDetail?.merchantId;
                if (!merchantId) {
                    console.error('merchantId is required');
                    return;
                }
                const res = await getStationScreenUpload({ merchantId });
                if (res) {
                    this.form = res;
                    const { kioskScreenPic, kioskPicSwitchSpeed, kioskMode } = res;

                    // 先回填模式（默认为图片模式）
                    if (kioskMode) {
                        this.configData.kioskMode = kioskMode;
                    } else {
                        this.configData.kioskMode = 1; // 默认图片模式
                    }

                    // 根据模式回填不同的数据（图片和视频共用 kioskScreenPic 字段）
                    // 先清空之前的数据
                    this.imageFileList = [];
                    this.videoFile = null;
                    this.videoFileList = [];

                    if (kioskScreenPic) {
                        if (this.configData.kioskMode === 2) {
                            // 视频模式：kioskScreenPic 存储的是视频URL（单个URL，不包含逗号）
                            // 为已保存的视频生成缩略图
                            this.generateThumbnailFromVideoUrl(kioskScreenPic)
                                .then((thumbnailUrl) => {
                                    this.videoFile = {
                                        name: 'video.mp4',
                                        url: kioskScreenPic,
                                        thumbUrl: thumbnailUrl // el-upload 使用 thumbUrl 显示缩略图
                                    };
                                    this.videoFileList = [this.videoFile];
                                    // currentVideoUrl 的 watch 会自动触发播放
                                })
                                .catch(() => {
                                    // 如果生成缩略图失败，仍然显示视频
                                    this.videoFile = {
                                        name: 'video.mp4',
                                        url: kioskScreenPic
                                    };
                                    this.videoFileList = [this.videoFile];
                                    // currentVideoUrl 的 watch 会自动触发播放
                                });
                        } else {
                            // 图片模式：kioskScreenPic 存储的是图片URL列表（逗号分隔）
                            const imageUrls = kioskScreenPic.split(',').filter((url) => url.trim());
                            this.imageFileList = imageUrls.map((url) => ({
                                name: '',
                                url: url.trim()
                            }));
                        }
                    }

                    // 回填切换速度：1->慢 2->正常 3->快
                    if (kioskPicSwitchSpeed) {
                        this.configData.kioskPicSwitchSpeed = kioskPicSwitchSpeed;
                    }
                }
            } catch (error) {
                console.error('加载配置失败:', error);
            }
        },
        async handleSave() {
            try {
                this.saving = true;
                const merchantId = this.merchantDetail?.merchantId;

                // 将切换速度转换为数字：slow->1, normal->2, fast->3
                const speedMap = {
                    slow: 1,
                    normal: 2,
                    fast: 3
                };

                const params = {
                    ...this.form,
                    merchantId,
                    ...this.configData
                };

                // 根据模式提交不同的数据（图片和视频共用 kioskScreenPic 字段）
                if (this.configData.kioskMode === 1) {
                    // 图片模式：提交图片列表（逗号分隔）
                    const kioskScreenPic = this.imageFileList
                        .map((item) => item.url)
                        .filter((url) => url)
                        .join(',');
                    params.kioskScreenPic = kioskScreenPic || undefined;
                } else if (this.configData.kioskMode === 2) {
                    // 视频模式：提交视频URL（单个URL），切换速度重置为正常（2）
                    params.kioskScreenPic = this.videoFile?.url || undefined;
                    params.kioskPicSwitchSpeed = 2; // 视频模式时切换速度设为正常
                }

                await saveStationScreenUpload(params);
                this.$message.success(this.$t('saveSuccessful'));
                this.$router.go(-1);
            } catch (error) {
                console.error('保存配置失败:', error);
                this.$message.error(error?.msg || '保存失败');
            } finally {
                this.saving = false;
            }
        },
        handleCancel() {
            this.$router.go(-1);
        },
        startImageRotation() {
            this.stopImageRotation();
            if (this.imageFileList.length <= 1 || this.configData.kioskMode !== 1) return;

            const speedMap = {
                slow: 5000,
                normal: 3000,
                fast: 2000
            };
            const interval = speedMap[this.configData.kioskPicSwitchSpeed] || 3000;

            this.rotationTimer = setInterval(() => {
                this.currentPreviewIndex = (this.currentPreviewIndex + 1) % this.imageFileList.length;
            }, interval);
        },
        stopImageRotation() {
            if (this.rotationTimer) {
                clearInterval(this.rotationTimer);
                this.rotationTimer = null;
            }
        },
        // 图片排序结束
        onImageSortEnd() {
            // 排序后重置预览索引
            this.currentPreviewIndex = 0;
        },
        // 触发上传
        triggerUpload() {
            // 触发隐藏的上传组件的上传按钮
            this.$nextTick(() => {
                const uploadBtn = this.$refs.imageUpload?.$el?.querySelector('.el-upload--picture-card');
                if (uploadBtn) {
                    uploadBtn.click();
                } else {
                    // 如果找不到按钮，尝试查找 input 元素
                    const fileInput = this.$refs.imageUpload?.$el?.querySelector('input[type="file"]');
                    if (fileInput) {
                        fileInput.click();
                    }
                }
            });
        },
        // 删除图片
        removeImage(index) {
            const newList = [...this.imageFileList];
            newList.splice(index, 1);
            this.imageFileList = newList;
        },
        // 视频上传前验证
        beforeVideoUpload(file) {
            const isMp4 = file.type === 'video/mp4';
            const isLt20M = file.size / 1024 / 1024 < 20;

            if (!isMp4) {
                this.$message.error(this.$t('videoFormatError'));
                return false;
            }
            if (!isLt20M) {
                this.$message.error(this.$t('videoSizeError'));
                return false;
            }

            // 验证视频分辨率（可选，需要异步读取视频信息）
            this.validateVideoResolution(file);

            // 手动触发上传，不自动添加到列表（避免显示中间块）
            this.handleVideoUpload({ file });

            // 返回 false 阻止自动添加到 file-list，避免显示上传中的中间块
            return false;
        },
        // 验证视频分辨率
        validateVideoResolution(file) {
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                const width = video.videoWidth;
                const height = video.videoHeight;
                // 建议分辨率1080*1920，但不强制
                if (width !== 1080 || height !== 1920) {
                    // 可以提示但不阻止上传
                    console.log(`视频分辨率: ${width}x${height}，建议分辨率: 1080x1920`);
                }
            };
            video.src = URL.createObjectURL(file);
        },
        // 从文件生成视频缩略图
        generateVideoThumbnail(file) {
            return new Promise((resolve, reject) => {
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.onloadedmetadata = () => {
                    video.currentTime = 0.1; // 获取第一帧
                };
                video.onseeked = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob(
                        (blob) => {
                            const thumbnailUrl = URL.createObjectURL(blob);
                            resolve(thumbnailUrl);
                            window.URL.revokeObjectURL(video.src);
                        },
                        'image/jpeg',
                        0.8
                    );
                };
                video.onerror = () => {
                    window.URL.revokeObjectURL(video.src);
                    reject(new Error('无法生成视频缩略图'));
                };
                video.src = URL.createObjectURL(file);
            });
        },
        // 从视频URL生成缩略图
        generateThumbnailFromVideoUrl(videoUrl) {
            return new Promise((resolve, reject) => {
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.crossOrigin = 'anonymous';
                video.onloadedmetadata = () => {
                    video.currentTime = 0.1;
                };
                video.onseeked = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob(
                        (blob) => {
                            const thumbnailUrl = URL.createObjectURL(blob);
                            resolve(thumbnailUrl);
                        },
                        'image/jpeg',
                        0.8
                    );
                };
                video.onerror = () => {
                    reject(new Error('无法生成视频缩略图'));
                };
                video.src = videoUrl;
            });
        },
        // 视频上传处理
        async handleVideoUpload(options) {
            const { file } = options;
            try {
                // 先上传视频
                const res = await common_upload(file, 'kiosk-config-video');

                // 生成视频缩略图
                let thumbnailUrl = null;
                try {
                    thumbnailUrl = await this.generateVideoThumbnail(file);
                } catch (thumbError) {
                    console.warn('生成缩略图失败:', thumbError);
                    // 缩略图生成失败不影响上传，继续执行
                }

                this.videoFile = {
                    name: file.name,
                    url: res.Location,
                    size: file.size,
                    thumbUrl: thumbnailUrl // el-upload 使用 thumbUrl 显示缩略图
                };
                this.videoFileList = [this.videoFile];
                console.log('this.videoFileList', this.videoFileList);

                // currentVideoUrl 的 watch 会自动触发播放

                this.$message.success(this.$t('saveSuccessful'));
            } catch (error) {
                this.$message.error('视频上传失败');
                console.error(error);
            }
        },
        // 删除视频
        handleVideoRemove() {
            this.videoFile = null;
            this.videoFileList = [];
        },
        // 播放视频
        playVideo() {
            const videoEl = this.$refs.previewVideo;
            if (!videoEl || !this.currentVideoUrl) {
                return;
            }

            // 获取当前视频的完整URL（包括可能的查询参数）
            const currentSrc = videoEl.src || videoEl.currentSrc;
            const newUrl = this.currentVideoUrl;

            // 如果URL没有变化且视频已经在播放，不需要重新加载
            if (currentSrc && currentSrc.includes(newUrl) && videoEl.readyState >= 2 && !videoEl.paused) {
                return;
            }

            // URL变化时，设置新的src并加载
            if (!currentSrc || !currentSrc.includes(newUrl)) {
                videoEl.src = newUrl;
                videoEl.load();
            }

            // 等待视频加载后播放
            const tryPlay = () => {
                const playPromise = videoEl.play();
                if (playPromise !== undefined) {
                    playPromise
                        .then(() => {
                            // 播放成功
                            console.log('视频播放成功');
                        })
                        .catch((error) => {
                            // 播放失败（可能是浏览器阻止自动播放）
                            console.warn('视频自动播放被阻止:', error);
                        });
                }
            };

            // 如果视频已经可以播放，直接播放；否则等待加载完成
            if (videoEl.readyState >= 2) {
                tryPlay();
            } else {
                videoEl.addEventListener('canplay', tryPlay, { once: true });
            }
        },
        // 格式化文件大小
        formatFileSize(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
        }
    }
};
</script>

<style lang="scss" scoped>
.kiosk-config-container {
    min-height: 600px;
}

.preview-panel {
    width: 360px;
    flex-shrink: 0;
}

.preview-screen {
    width: 100%;
    height: 640px;
    background: #f5f5f5;
    border-radius: 8px;
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.screen-content {
    flex: 1;
    width: 100%;
    position: relative;

    &.empty {
        display: flex;
        align-items: center;
        justify-content: center;
    }
}

.bottom-overlay {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: #e0e0e0;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
}

.start-text {
    color: #c0c0c0;
    font-size: 14px;
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.preview-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    transition: opacity 0.5s ease;
}

.video-preview {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
}

.start-button-container {
    padding: 20px;
    display: flex;
    justify-content: center;
    align-items: center;
}

.start-button {
    width: 120px;
    height: 40px;
    background: #e8e8e8;
    border: none;
    border-radius: 4px;
    color: #666;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 1px;

    &:hover {
        background: #ddd;
    }
}

.config-panel {
    padding: 0 20px;
}

.config-section {
    .section-title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
        margin-bottom: 16px;
    }
}

.mode-selector,
.speed-selector {
    display: flex;
    align-items: center;
}

.upload-tip {
    font-size: 14px;
    color: #999;
    margin-bottom: 16px;
    line-height: 1.5;
}

.upload-area {
    margin-top: 16px;
}

.hidden-upload {
    position: absolute;
    opacity: 0;
    pointer-events: none;
    z-index: -1;
    // 隐藏上传组件的缩略图显示
    ::v-deep .el-upload-list--picture-card {
        display: none !important;
    }
    // 保留上传按钮的功能
    ::v-deep .el-upload--picture-card {
        width: 114px;
        height: 114px;
        line-height: 112px;
        pointer-events: auto;
        opacity: 1;
    }
}

.sortable-image-list {
    margin-top: 0;
}

.image-list-container {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: flex-start;
}

// 确保 draggable 组件横向排列
.draggable-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.sortable-image-item {
    position: relative;
    width: 114px;
    height: 114px;
    border-radius: 4px;
    overflow: hidden;
    cursor: move;
    border: 1px solid #d9d9d9;
    background: #fafafa;

    img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
    }

    .item-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s;

        .drag-handle {
            color: #fff;
            margin-right: 4px;
        }

        .item-index {
            color: #fff;
            font-size: 14px;
            font-weight: 500;
        }
    }

    .item-actions {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 20px;
        height: 20px;
        background: rgba(0, 0, 0, 0.6);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s;
        z-index: 2;

        .delete-icon {
            color: #fff;
        }
    }

    &:hover {
        .item-overlay {
            opacity: 1;
        }
        .item-actions {
            opacity: 1;
        }
    }
}

.upload-button-item {
    width: 114px;
    height: 114px;
    border: 1px dashed #d9d9d9;
    border-radius: 4px;
    background: #fafafa;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.3s;

    &:hover {
        border-color: #409eff;
    }
}

.ghost-item {
    opacity: 0.5;
}

.video-upload-container {
    .video-upload-btn {
        width: 114px;
        height: 114px;
        border: 1px dashed #d9d9d9;
        border-radius: 4px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: border-color 0.3s;

        &:hover {
            border-color: #409eff;
        }

        .upload-text {
            margin-top: 8px;
            font-size: 12px;
            color: #999;
        }
    }
}

// 视频上传组件样式
::v-deep .video-upload-wrapper {
    .el-upload-list--picture-card {
        .el-upload-list__item {
            width: 114px;
            height: 114px;
            position: relative;

            // 隐藏文件名
            .el-upload-list__item-name {
                display: none !important;
            }

            // 隐藏上传进度条和上传中状态
            .el-progress,
            .el-upload-list__item-status-label,
            .el-icon-upload-success,
            .el-icon-circle-check {
                display: none !important;
            }

            // 确保缩略图正确显示
            .el-upload-list__item-thumbnail {
                width: 100%;
                height: 100%;
                object-fit: cover;
                display: block;
            }

            // 视频占位符
            .video-placeholder {
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: #f5f5f5;
            }

            // 删除按钮样式
            .el-upload-list__item-actions {
                position: absolute;
                top: 0;
                right: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0;
                transition: opacity 0.3s;

                .el-upload-list__item-delete {
                    color: #fff;
                    font-size: 18px;
                    cursor: pointer;

                    &:hover {
                        color: #f56c6c;
                    }
                }
            }

            &:hover .el-upload-list__item-actions {
                opacity: 1;
            }
        }
    }

    .el-upload--picture-card {
        width: 114px;
        height: 114px;
        line-height: 112px;
    }
}

::v-deep .hide-upload .el-upload {
    display: none !important;
}

// 隐藏视频上传按钮（当已有视频时）
::v-deep .video-upload-wrapper.hide-upload-btn .el-upload--picture-card {
    display: none !important;
}
</style>
