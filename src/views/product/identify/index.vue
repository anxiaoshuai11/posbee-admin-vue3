<template>
    <div class="w-100">
        <SubTitle :title="$t('menuIdentify')"></SubTitle>
        <div class="default-card min-h-420 flex-row">
            <div v-show="showMask" id="mask" @click="closeMask">
                <div class="Tips">请框选需要重新识别的区域</div>
            </div>
            <div
                class="crop-region w-1_2 flex-column my-16 mx-16 align-items-center"
            >
                <div
                    v-loading="loading"
                    element-loading-text="识别中..."
                    style="width: 100%; height: 465px; z-index: 1001"
                >
                    <div
                        class="tips flex-column align-items-center justify-content-center"
                        v-if="imgUrlList.length === 0"
                    >
                        请先上传菜单图片！
                    </div>
                    <vue-cropper
                        v-if="imgUrlList.length > 0"
                        style="
                            width: 100%;
                            height: 100%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                        "
                        ref="cropper"
                        :src="currentImgUrl"
                        :centerBox="true"
                        dragMode="crop"
                        @cropstart="showTools = false"
                        @cropend="cropEnd"
                        :autoCrop="false"
                        :viewMode="2"
                        :imgStyle="{ height: '465px', width: 'auto' }"
                    />
                    <div
                        v-show="showTools"
                        :style="toolsStyles"
                        class="crop-tools flex-row"
                    >
                        <i
                            title="识别菜名"
                            @click="clickIdentify"
                            class="el-icon-full-screen"
                        ></i>
                        <i
                            title="关闭"
                            @click="clearCrop"
                            class="el-icon-close"
                        ></i>
                    </div>
                </div>
                <UploadImage
                    :current-img-url="currentImgUrl"
                    :img-url-list="imgUrlList"
                    :remove-img="removeImg"
                    :view-img="viewImg"
                    @addImageList="(image) => this.imgUrlList.push(image)"
                    @setImageId="(id) => setImageId(id)"
                />
                <div v-if="imgUrlList.length > 0" class="button flex-row">
                    <b-button
                        variant="primary"
                        @click="previous"
                        :disabled="isFirstImage"
                    >
                        上一张
                    </b-button>
                    <b-button
                        variant="primary"
                        @click="next"
                        :disabled="isLastImage"
                    >
                        下一张
                    </b-button>
                </div>
            </div>
            <div class="w-1_2 flex-column">
                <ResultTable
                    ref="menuCollapse"
                    :menus="menus"
                    @updateMenus="(newMenus) => (menus = newMenus)"
                    @updateGroups="(newGroups) => (groups = newGroups)"
                    @updateSelectGroup="(group) => (selectGroup = group)"
                    :groups="groups"
                    :select-group="selectGroup"
                    :switch-group="(id) => (selectGroup = id)"
                    @updateMask="(obj) => (maskInfo = obj)"
                />
            </div>
        </div>
    </div>
</template>

<script>
import VueCropper from "vue-cropperjs";
import "cropperjs/dist/cropper.css";
import UploadImage from "@/views/product/identify/commponents/UploadImage.vue";
import ResultTable from "@/views/product/identify/commponents/ResultTable.vue";
import axios from "axios";
import { v4 as uuidV4 } from "uuid";
import { mapState } from "vuex";
import { deleteMenuImage, getMenuImage } from "@/api/modules/merchant";

export default {
    components: {
        ResultTable,
        UploadImage,
        VueCropper,
    },
    data() {
        return {
            imgUrlList: [],
            blobUrl: "",
            blob: new Blob(),
            currentImgIndex: 0,
            menus: [],
            loading: false,
            toolsStyles: {},
            showTools: false,
            selectGroup: "",
            groups: [],
            maskInfo: {
                visible: false,
            }
        };
    },
    computed: {
        ...mapState("user", ["userInfo"]),
        currentImgUrl() {
            return this.imgUrlList.length > 0
                ? this.imgUrlList[this.currentImgIndex].url
                : "";
        },
        isFirstImage() {
            return this.currentImgIndex === 0;
        },
        isLastImage() {
            return this.currentImgIndex === this.imgUrlList.length - 1;
        },
        showMask() {
            return this.maskInfo.visible;
        },
    },
    created() {
        this.getImageList();
    },
    methods: {
        closeMask() {
            this.maskInfo = {
                visible: false,
            };
        },
        setImageId(id) {
            this.imgUrlList=this.imgUrlList.map((img)=>{
                if(img.id===null){
                    img.id=id
                }
                return img
            })
        },
        getImageList() {
            const currentDate = new Date(); // 获取当前时间
            currentDate.setMonth(currentDate.getMonth() - 1); // 设置月份为一个月前
            const timestamp = currentDate.getTime(); // 获取时间戳
            const data = {
                merchantId: this.userInfo.merchantId,
                createTime: timestamp,
            };
            getMenuImage(data)
                .then((res) => {
                    this.imgUrlList = res.map((item) => ({
                        id: item.id,
                        url: item.image,
                    }));
                })
                .catch((error) => {
                    console.log(error);
                });
        },
        switchImage(newUrl) {
            this.showTools = false;
            const img = new Image();
            img.src = newUrl; // 新图片的路径
            img.onload = () => {
                // 图片加载完成后再执行Cropper.js的切换逻辑
                this.$refs.cropper.replace(newUrl);
            };
        },
        cropEnd() {
            try {
                this.$refs.cropper.getCroppedCanvas().toBlob((blob) => {
                    // 显示工具栏
                    this.showTools = true;
                    this.blob = blob;
                    this.blobUrl = URL.createObjectURL(blob);
                    const crop = this.$refs.cropper.getCropBoxData();
                    this.toolsStyles = {
                        top: `${-465 + crop.top + crop.height}px`,
                        left: `${-70 + crop.left + crop.width}px`,
                    };
                });
            } catch (e) {
                console.log(e);
            }
        },
        clearCrop() {
            this.$refs.cropper.clear();
            this.showTools = false;
        },
        previous() {
            if (!this.isFirstImage) {
                this.currentImgIndex -= 1;
                this.switchImage(this.currentImgUrl);
            }
        },
        countWaysToJump(n) {
            if (n <= 0) {
                return 0;
            }

            // 创建一个数组用于保存跳上每一级台阶的跳法数量
            const dp = new Array(n + 1);
            dp[0] = 0;
            dp[1] = 1;
            dp[2] = 2;

            // 从第3级开始计算每一级台阶的跳法数量
            for (let i = 3; i <= n; i++) {
                dp[i] = dp[i - 1] + dp[i - 2];
            }

            return dp[n];
        },
        next() {
            // 示例调用
            const numberOfWays = this.countWaysToJump(20);
            console.log(`青蛙跳上20级台阶的总跳法为：${numberOfWays}`);
            return
            if (!this.isLastImage) {
                this.currentImgIndex += 1;
                this.switchImage(this.currentImgUrl);
            }
        },
        viewImg(file) {
            this.currentImgIndex = this.imgUrlList.findIndex(
                (img) => img.url === file.url
            );
            this.switchImage(this.currentImgUrl);
        },
        removeImg(file) {
            deleteMenuImage(file.id)
                .then((res) => {
                    this.imgUrlList = this.imgUrlList.filter(
                        (img) => img.url !== file.url
                    );
                    this.currentImgIndex = 0;
                    this.switchImage(this.currentImgUrl);
                })
                .catch((e) => {
                    console.log(e);
                });
        },

        baiduOcr() {
            const accessToken =
                "24.4e5df35899e8a5da62237a5d588a8825.2592000.1705737887.282335-42030365";
            const ocrApiUrl = `https://aip.baidubce.com/rest/2.0/ocr/v1/accurate_basic?access_token=${accessToken}`;
            const headers = {
                "Content-Type": "application/x-www-form-urlencoded",
                Accept: "application/json",
            };

            const reader = new FileReader();
            reader.readAsDataURL(this.blob);

            return new Promise((resolve, reject) => {
                reader.onload = async () => {
                    const formData = new FormData();
                    formData.append(
                        "image",
                        reader.result.replace(/^data:image\/\w+;base64,/, "")
                    );

                    try {
                        const response = await axios.post(ocrApiUrl, formData, {
                            headers,
                        });
                        resolve(response.data.words_result);
                    } catch (error) {
                        reject(error);
                    }
                };
            });
        },

        async addMenuGroup(data) {
            const confirmResult = await this.$confirm(
                "检测到识别结果疑似为菜单分类，是否确认添加？",
                "提示",
                {
                    confirmButtonText: "确定",
                    cancelButtonText: "取消",
                    type: "warning",
                    showClose: false,
                    closeOnClickModal: false,
                    center: true,
                }
            );

            if (confirmResult) {
                const groupId = uuidV4();
                this.groups.push({
                    id: groupId,
                    name: data[0].words,
                });
                this.selectGroup = groupId;
                this.$message.success("添加成功!");
            } else {
                this.$message.error("添加失败!");
            }

            // 无论结果如何，都清除裁剪
            this.clearCrop();
        },

        handleAgainIdentify(result) {
            if ("id" in this.maskInfo) {
                this.groups[this.maskInfo.index].name = result[0].words;
            }
            if ("groupId" in this.maskInfo) {
                const data = this.handleWords(result);
                this.menus[this.maskInfo.index].name = data[0].name;
                this.menus[this.maskInfo.index].basePrice = data[0].basePrice;
                this.menus[this.maskInfo.index].description = data[0].description.trim();
            }
            this.maskInfo = {
                visible: false,
            };
        },

        // 辅助函数，根据已经区分好的菜单字符串，提取其他信息
        extractMenuItem(i,str){
            const menuItem = {}
            const menuStr = str.slice(i.length,str.length)

            const priceRegex = /(\$?\d+(\.\d{1,2})?)/g;
            let match;
            // 查找价格的位置，以价格位置为基准，区分出菜名和描述
            while ((match = priceRegex.exec(menuStr)) !== null) {
                const priceIndex = match.index
                menuItem.name = i.replace(/\s/g,'')+menuStr.slice(0,priceIndex)
                menuItem.basePrice = match[0]
                menuItem.description = menuStr.slice(priceIndex+match[0].length,menuStr.length).trim()
                menuItem.groupId = this.selectGroup
            }

            return menuItem
        },

        handleWords(data){
            let wordStr;
            wordStr = data.map((item) => item.words).join(" ");

            // 使用正则表达式匹配菜单序号
            const menuIndexRegex = /((?:[A-Z]|[A-Z]\s)?\d+\.)[^0-9]/g;
            let match;
            let matchArr = [];
            let menus = []

            while ((match = menuIndexRegex.exec(wordStr)) !== null) {
                matchArr.push(match)
            }
            // 检测出，识别结果是有带序号的
            if(matchArr.length>0){
                for(let i=0;i<matchArr.length;i++) {
                    const startIndex = matchArr[i].index
                    const endIndex = i<matchArr.length-1?matchArr[i+1].index:wordStr.length-1
                    const menuIndex = matchArr[i][1]
                    // 截取序号到下个序号中间的文本
                    const menuStr = wordStr.slice(startIndex, endIndex)
                    const menuItem = this.extractMenuItem(menuIndex,menuStr)

                    menus.push(menuItem)
                }
            }else {
                // 当没有序号时，识别菜名、价格和描述
                wordStr = data.map((item) => item.words).join(": ");
                matchArr = []

                const menuItemPattern = /\b([A-Za-z0-9&\s]+(\([^)]*\))?)\s*:\s*(\$?\d+(\.\d{1,2})?)\b/g

                while ((match = menuItemPattern.exec(wordStr)) !== null) {
                    matchArr.push(match)
                }

                for(let i=0;i<matchArr.length;i++) {
                    const menuItem = {}
                    const startIndex = matchArr[i].index
                    const endIndex = i<matchArr.length-1?matchArr[i+1].index:wordStr.length-1
                    // 菜名和价格的长度
                    const length = startIndex+matchArr[i][0].length
                    menuItem.name = matchArr[i][1]
                    menuItem.basePrice = matchArr[i][3]
                    menuItem.description = wordStr.slice(length, endIndex).replaceAll(':','').trim()
                    menuItem.groupId = this.selectGroup

                    menus.push(menuItem)
                }
            }

            return menus
        },

        async clickIdentify() {
            try {
                this.loading = true;
                const data = await this.baiduOcr();

                if (this.showMask) {
                    // 重新识别结果处理
                    this.handleAgainIdentify(data);
                    return;
                }

                if (data.length === 1) {
                    // 如果只有一个结果，询问是否确认添加菜单分类
                    await this.addMenuGroup(data);
                    return;
                }

                if (this.selectGroup === "") {
                    this.groups.push({
                        id: "0",
                        name: "未分组菜品",
                    });
                    this.selectGroup = "0";
                }

                const menus = this.handleWords(data);

                // 过滤掉菜单和this.menus之间的重复项
                this.menus = Array.from(
                    new Set([...this.menus, ...menus].map(JSON.stringify))
                ).map(JSON.parse);
                this.$refs.menuCollapse.activeCollapse = this.selectGroup;
            } catch (err) {
                console.error(err);
            } finally {
                this.clearCrop();
                this.loading = false;
            }
        },
    },
};
</script>

<style lang="scss" scoped>
#mask {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 1000;

    .Tips {
        width: 100%;
        font-size: 22px;
        font-weight: bold;
        text-align: center;
        color: white;
        margin: 30px 0;
    }
}

.crop-region {
    gap: 16px;

    .button {
        gap: 16px;
    }

    .tips {
        width: 100%;
        height: 465px;
        font-size: 20px;
        font-weight: bold;
    }

    .crop-tools {
        width: 70px;
        height: 30px;
        margin-top: 4px;
        background-color: #f9f9f9;
        position: relative;
        font-size: 24px;
        align-items: center;
        justify-content: space-around;

        .el-icon-close {
            font-size: 28px;
            cursor: pointer;
            color: #ea5455;
        }

        .el-icon-full-screen:hover {
            cursor: pointer;
            color: #7367f0;
        }
    }
}

.crop-result {
    margin: 20px 16px;
    gap: 16px;

    .title {
        font-size: 20px;
        font-weight: bold;
    }

    .block {
        width: 400px;
        height: 200px;
        border: 1px solid #666666;
    }

    img {
        object-fit: contain;
        width: 100%;
        height: 100%;
    }
}
</style>
