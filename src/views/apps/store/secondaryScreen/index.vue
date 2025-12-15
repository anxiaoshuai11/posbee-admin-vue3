<template>
    <div class="w-100">
        <div class="w-100 mb-12 d-flex justify-content-between align-items-center">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('secondaryScreen')"></SubTitle>
            </div>
            <div class="d-flex align-items-center" style="gap: 16px">
                <b-button variant="outline-secondary" @click="handleCancel">{{ $t('cancel') }}</b-button>
                <SubmitButton variant="primary" :loading="saving" @click="handleSave">{{ $t('save') }}</SubmitButton>
            </div>
        </div>
        <div class="default-card mt-12 p-20">
            <div class="secondary-screen-container">
                <!-- 闲时待机屏 -->
                <div class="screen-section">
                    <div class="section-header">
                        <div class="section-title-bar"></div>
                        <h3 class="section-title">{{ $t('idleStandbyScreen') }}</h3>
                    </div>
                    <p class="section-desc">{{ $t('idleStandbyScreenDesc') }}</p>
                    <div class="section-content d-flex" style="gap: 40px">
                        <!-- 左侧预览区域 -->
                        <div class="preview-area">
                            <div class="preview-box idle-preview">
                                <img v-if="currentIdleImage" :src="currentIdleImage" alt="" class="preview-image" />
                                <img v-else-if="defaultBackgroundUrl" :src="defaultBackgroundUrl" alt="" class="preview-image" />
                            </div>
                        </div>
                        <!-- 右侧上传区域 -->
                        <div class="upload-area">
                            <div class="upload-label">{{ $t('backgroundImage') }}</div>
                            <p class="upload-tip">{{ $t('backgroundImageTip') }}</p>
                            <div class="upload-container">
                                <!-- 隐藏的上传组件，用于处理上传和裁切 -->
                                <div class="hidden-upload">
                                    <PUpload
                                        ref="idleImageUpload"
                                        :file-list.sync="idleImageList"
                                        :limit="6"
                                        :limitMB="3"
                                        cropper
                                        :cropperOptions="idleCropperOptions"
                                        accept="image/jpeg,image/jpg,image/png"
                                        folder="secondary-screen-idle"
                                    />
                                </div>
                                <!-- 统一的图片列表（支持拖拽排序和删除） -->
                                <div class="sortable-image-list">
                                    <div class="image-list-container">
                                        <draggable v-model="idleImageList" :animation="200" handle=".drag-handle" ghost-class="ghost-item" @end="onIdleImageSortEnd" class="draggable-list">
                                            <div v-for="(item, index) in idleImageList" :key="item.url || index" class="sortable-image-item">
                                                <img :src="item.url" alt="" />
                                                <div class="item-overlay">
                                                    <feather-icon icon="MoveIcon" size="16" class="drag-handle cursor-pointer" />
                                                    <span class="item-index">{{ index + 1 }}</span>
                                                </div>
                                                <div class="item-actions">
                                                    <feather-icon icon="XIcon" size="14" class="delete-icon cursor-pointer" @click.stop="removeIdleImage(index)" />
                                                </div>
                                            </div>
                                        </draggable>
                                        <!-- 上传按钮 -->
                                        <div v-if="idleImageList.length < 6" class="upload-button-item" @click="triggerIdleUpload">
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M 00,10 h 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                <path d="M 10,00 v 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- 订单屏 -->
                <div class="screen-section mt-5">
                    <div class="section-header">
                        <div class="section-title-bar"></div>
                        <h3 class="section-title">{{ $t('orderScreen') }}</h3>
                    </div>
                    <p class="section-desc">{{ $t('orderScreenDesc') }}</p>
                    <div class="section-content d-flex" style="gap: 40px">
                        <!-- 左侧预览区域 -->
                        <div class="preview-area">
                            <div class="preview-box order-preview">
                                <div v-if="currentOrderImage">
                                    <img :src="currentOrderImage" alt="" class="order-background" />
                                    <img :src="orderOccupancyUrl" alt="" class="order-occupancy" />
                                </div>
                                <img v-else-if="defaultBackgroundUrl" :src="defaultBackgroundUrl" alt="" class="order-background" />
                            </div>
                        </div>
                        <!-- 右侧上传区域 -->
                        <div class="upload-area">
                            <div class="upload-label">{{ $t('backgroundImage') }}</div>
                            <p class="upload-tip">{{ $t('backgroundImageTip') }}</p>
                            <div class="upload-container">
                                <!-- 隐藏的上传组件，用于处理上传和裁切 -->
                                <div class="hidden-upload">
                                    <PUpload
                                        ref="orderImageUpload"
                                        :file-list.sync="orderImageList"
                                        :limit="6"
                                        :limitMB="3"
                                        cropper
                                        :cropperOptions="orderCropperOptions"
                                        accept="image/jpeg,image/jpg,image/png"
                                        folder="secondary-screen-order"
                                    />
                                </div>
                                <!-- 统一的图片列表（支持拖拽排序和删除） -->
                                <div class="sortable-image-list">
                                    <div class="image-list-container">
                                        <draggable v-model="orderImageList" :animation="200" handle=".drag-handle" ghost-class="ghost-item" @end="onOrderImageSortEnd" class="draggable-list">
                                            <div v-for="(item, index) in orderImageList" :key="item.url || index" class="sortable-image-item">
                                                <img :src="item.url" alt="" />
                                                <div class="item-overlay">
                                                    <feather-icon icon="MoveIcon" size="16" class="drag-handle cursor-pointer" />
                                                    <span class="item-index">{{ index + 1 }}</span>
                                                </div>
                                                <div class="item-actions">
                                                    <feather-icon icon="XIcon" size="14" class="delete-icon cursor-pointer" @click.stop="removeOrderImage(index)" />
                                                </div>
                                            </div>
                                        </draggable>
                                        <!-- 上传按钮 -->
                                        <div v-if="orderImageList.length < 6" class="upload-button-item" @click="triggerOrderUpload">
                                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                <path d="M 00,10 h 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                                <path d="M 10,00 v 20" stroke="#999999" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import draggable from 'vuedraggable';
import { getStationScreenUpload, saveStationScreenUpload } from '@/api/modules/storeManagement';
import { mapState } from 'vuex';

export default {
    name: 'SecondaryScreen',
    components: {
        draggable
    },
    data() {
        return {
            form: {},
            saving: false,
            idleImageList: [],
            orderImageList: [],
            currentIdleIndex: 0,
            currentOrderIndex: 0,
            idleRotationTimer: null,
            orderRotationTimer: null,
            // 默认背景图片URL（需要从配置或API获取）
            defaultBackgroundUrl: require('@/assets/image/svg/default-background.svg'),
            // 订单屏遮盖图片
            orderOccupancyUrl: require('@/assets/image/svg/order-occupancy.svg'),
            // 裁切配置
            idleCropperOptions: {
                centerBox: true,
                fixed: true,
                fixedNumber: [16, 9],
                infoTrue: true,
                full: true,
                autoCropWidth: 1920,
                autoCropHeight: 1080
            },
            orderCropperOptions: {
                centerBox: true,
                fixed: true,
                fixedNumber: [16, 9],
                infoTrue: true,
                full: true,
                autoCropWidth: 1920,
                autoCropHeight: 1080
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        currentIdleImage() {
            if (this.idleImageList.length > 0 && this.idleImageList[this.currentIdleIndex]) {
                return this.idleImageList[this.currentIdleIndex].url;
            }
            // 未配置时使用默认背景
            return '';
        },
        currentOrderImage() {
            if (this.orderImageList.length > 0 && this.orderImageList[this.currentOrderIndex]) {
                return this.orderImageList[this.currentOrderIndex].url;
            }
            // 未配置时使用默认背景
            return '';
        }
    },
    watch: {
        idleImageList: {
            handler() {
                if (this.idleImageList.length > 1) {
                    this.startIdleRotation();
                } else {
                    this.stopIdleRotation();
                    this.currentIdleIndex = 0;
                }
            },
            immediate: true
        },
        orderImageList: {
            handler() {
                if (this.orderImageList.length > 1) {
                    this.startOrderRotation();
                } else {
                    this.stopOrderRotation();
                    this.currentOrderIndex = 0;
                }
            },
            immediate: true
        }
    },
    mounted() {
        this.loadConfig();
    },
    beforeDestroy() {
        this.stopIdleRotation();
        this.stopOrderRotation();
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
                    const { secondScreenPic, orderScreenPic } = res;

                    // 回填待机屏图片（副屏图片）
                    if (secondScreenPic) {
                        const imageUrls = secondScreenPic.split(',').filter((url) => url.trim());
                        this.idleImageList = imageUrls.map((url) => ({
                            name: '',
                            url: url.trim()
                        }));
                    }

                    // 回填订单屏图片（点餐屏图片）
                    if (orderScreenPic) {
                        const imageUrls = orderScreenPic.split(',').filter((url) => url.trim());
                        this.orderImageList = imageUrls.map((url) => ({
                            name: '',
                            url: url.trim()
                        }));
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

                // 将图片数组转换为逗号分隔的字符串
                const secondScreenPic = this.idleImageList
                    .map((item) => item.url)
                    .filter((url) => url)
                    .join(',');
                const orderScreenPic = this.orderImageList
                    .map((item) => item.url)
                    .filter((url) => url)
                    .join(',');

                const params = {
                    ...this.form,
                    merchantId,
                    secondScreenPic: secondScreenPic || undefined,
                    orderScreenPic: orderScreenPic || undefined
                };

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
        startIdleRotation() {
            this.stopIdleRotation();
            if (this.idleImageList.length <= 1) return;

            this.idleRotationTimer = setInterval(() => {
                this.currentIdleIndex = (this.currentIdleIndex + 1) % this.idleImageList.length;
            }, 3000);
        },
        stopIdleRotation() {
            if (this.idleRotationTimer) {
                clearInterval(this.idleRotationTimer);
                this.idleRotationTimer = null;
            }
        },
        startOrderRotation() {
            this.stopOrderRotation();
            if (this.orderImageList.length <= 1) return;

            this.orderRotationTimer = setInterval(() => {
                this.currentOrderIndex = (this.currentOrderIndex + 1) % this.orderImageList.length;
            }, 3000);
        },
        stopOrderRotation() {
            if (this.orderRotationTimer) {
                clearInterval(this.orderRotationTimer);
                this.orderRotationTimer = null;
            }
        },
        // 待机屏图片排序结束
        onIdleImageSortEnd() {
            // 排序后重置预览索引
            this.currentIdleIndex = 0;
        },
        // 订单屏图片排序结束
        onOrderImageSortEnd() {
            // 排序后重置预览索引
            this.currentOrderIndex = 0;
        },
        // 触发待机屏上传
        triggerIdleUpload() {
            // 触发隐藏的上传组件的上传按钮
            this.$nextTick(() => {
                const uploadBtn = this.$refs.idleImageUpload?.$el?.querySelector('.el-upload--picture-card');
                if (uploadBtn) {
                    uploadBtn.click();
                } else {
                    // 如果找不到按钮，尝试查找 input 元素
                    const fileInput = this.$refs.idleImageUpload?.$el?.querySelector('input[type="file"]');
                    if (fileInput) {
                        fileInput.click();
                    }
                }
            });
        },
        // 触发订单屏上传
        triggerOrderUpload() {
            // 触发隐藏的上传组件的上传按钮
            this.$nextTick(() => {
                const uploadBtn = this.$refs.orderImageUpload?.$el?.querySelector('.el-upload--picture-card');
                if (uploadBtn) {
                    uploadBtn.click();
                } else {
                    // 如果找不到按钮，尝试查找 input 元素
                    const fileInput = this.$refs.orderImageUpload?.$el?.querySelector('input[type="file"]');
                    if (fileInput) {
                        fileInput.click();
                    }
                }
            });
        },
        // 删除待机屏图片
        removeIdleImage(index) {
            const newList = [...this.idleImageList];
            newList.splice(index, 1);
            this.idleImageList = newList;
        },
        // 删除订单屏图片
        removeOrderImage(index) {
            const newList = [...this.orderImageList];
            newList.splice(index, 1);
            this.orderImageList = newList;
        }
    }
};
</script>

<style lang="scss" scoped>
.secondary-screen-container {
    padding: 20px 0;
}

.screen-section {
    .section-header {
        display: flex;
        align-items: center;
        margin-bottom: 12px;
    }

    .section-title-bar {
        width: 4px;
        height: 24px;
        background: #695aff;
        margin-right: 12px;
        border-radius: 2px;
    }

    .section-title {
        font-size: 20px;
        font-weight: 600;
        color: #333;
        margin: 0;
    }

    .section-desc {
        font-size: 14px;
        color: #999;
        margin-bottom: 24px;
        line-height: 1.5;
    }
}

.section-content {
    .preview-area {
        width: 420px;
        flex-shrink: 0;
    }

    .preview-box {
        width: 100%;
        border-radius: 10px;
        overflow: hidden;
        position: relative;
        border: 1px solid #d9d9d9;

        &.idle-preview {
            aspect-ratio: 16 / 9;
        }

        &.order-preview {
            aspect-ratio: 16 / 9;
        }

        &.empty {
            display: flex;
            align-items: center;
            justify-content: center;
        }
    }

    .preview-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        transition: opacity 0.5s ease;
    }

    .order-background {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        z-index: 1;
        transition: opacity 0.5s ease;
    }

    .order-occupancy {
        position: absolute;
        top: 0;
        right: 0;
        width: 280px;
        height: 100%;
        object-fit: cover;
        object-position: right center;
        z-index: 2;
        pointer-events: none;
    }

    .upload-area {
        flex: 1;
    }

    .upload-label {
        font-size: 16px;
        font-weight: 500;
        color: #333;
        margin-bottom: 8px;
    }

    .upload-tip {
        font-size: 14px;
        color: #999;
        margin-bottom: 16px;
        line-height: 1.5;
    }

    .upload-container {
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
}
</style>
