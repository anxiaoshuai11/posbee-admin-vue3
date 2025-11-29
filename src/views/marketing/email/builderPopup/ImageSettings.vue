<template>
    <div>
        <div class="font-medium-3 pl-20 py-12 border-bottom">{{ $t('imageSettings') }}</div>
        <div class="p-20">
            <div class="image-uploader" @dragover.prevent @drop.prevent="handleDrop">
                <div class="preview-container d-flex align-items-center">
                    <img v-if="previewUrl" :src="previewUrl" alt="Preview" class="preview-image" />
                    <div>
                        <b-button size="sm" class="mt-12 mx-auto" variant="primary" @click="triggerUpload">{{ $t('upload') }}</b-button>
                        <div class="font-small-3 color999 mt-12 px-12">{{ $t('imageSizeLimit') }}</div>
                    </div>
                </div>
                <input ref="fileInput" type="file" accept=".jpg,.jpeg,.png,.webp,.gif" class="hidden-input" @change="handleFileChange" />
            </div>
        </div>
    </div>
</template>
<script>
import { nodeLastChild } from '@/utils/email';
import { common_upload } from '@/api/modules/upload';
export default {
    name: 'ImageUploader',
    props: {
        //选中的节点
        selectedNode: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            previewUrl: null,
            //最后一个mj-image节点
            lastNode: null
        };
    },
    watch: {
        selectedNode: {
            handler(newVal) {
                this.lastNode = nodeLastChild(newVal);
                if (this.lastNode?.type === 'mj-image') {
                    //取出节点中的图片地址
                    this.previewUrl = this.lastNode?.attributes.src || '';
                } else {
                    //如果不是图片节点，清空预览图
                    this.previewUrl = null;
                }
            }
        }
    },
    created() {
        this.$bus.$on('imageSettingsDeleteImage', this.deleteNodeImage);
        this.$bus.$on('imageSettingsImageUpload', this.triggerUpload);
    },
    beforeDestroy() {
        this.$bus.$off('imageSettingsDeleteImage', this.deleteNodeImage);
        this.$bus.$off('imageSettingsImageUpload', this.triggerUpload);
    },
    methods: {
        //删除节点中的图片
        deleteNodeImage() {
            this.previewUrl = '';
            this.$emit('change', { id: this.lastNode?.id, url: '' });
        },
        triggerUpload() {
            this.$refs.fileInput.click();
        },
        handleFileChange(e) {
            const file = e.target.files[0];
            this.processFile(file);
            // 修复同一文件第二次选择不触发 change 的问题
            // 重置 input 的值，确保每次选择（即使是同一文件）都会触发变更逻辑
            e.target.value = '';
        },
        handleDrop(e) {
            const file = e.dataTransfer.files[0];
            this.processFile(file);
        },
        processFile(file) {
            if (!file) return;
            // 校验文件类型是否为图片类型
            const validTypes = ['image/jpg', 'image/jpeg', 'image/png'];
            if (!validTypes.includes(file.type)) {
                this.$message.error(this.$t('invalidImageType'));
                return;
            }
            // 校验大小（2MB）
            if (file.size > 2 * 1024 * 1024) {
                this.$message.error(this.$t('fileSizeLimit_2MB'));
                return;
            }
            // 校验宽高
            const img = new Image();
            img.src = URL.createObjectURL(file);
            img.onload = () => {
                const minSize = 200;
                const maxSize = 2000;
                if (img.width < minSize || img.height < minSize || img.width > maxSize || img.height > maxSize) {
                    let errorText = this.langReplace(this.$t('imageDimensionLimit'), {
                        minSize,
                        maxSize
                    });
                    this.$message.error(errorText);
                    URL.revokeObjectURL(img.src); // 释放对象URL
                    return;
                }

                const reader = new FileReader();
                reader.onload = (e) => {
                    this.previewUrl = e.target.result;
                    common_upload(file, this.folder)
                        .then((res) => {
                            this.previewUrl = res.Location;
                            let params = {
                                id: this.lastNode?.id,
                                url: res.Location,
                                //宽度最大600，上传的图片要成比例
                                width: (img.width * 0.3).toFixed(2),
                                height: (img.height * 0.3).toFixed(2)
                            };
                            this.$emit('change', params);
                        })
                        .catch(() => {
                            this.$message.error(this.$t('imageUploadFailed'));
                        });
                };
                reader.readAsDataURL(file);
            };
            img.onerror = () => {
                this.$message.error('Failed to load image');
                URL.revokeObjectURL(img.src);
            };
        }
    }
};
</script>
<style scoped lang="scss">
.image-uploader {
    border: 1px dashed #b4b4b4;
    border-radius: 8px;
    text-align: center;
    padding: 10px;
    cursor: pointer;
    width: 100%;
    height: 140px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
}

.upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
}

.replace-btn {
    background-color: #3b57f2;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 6px 16px;
    cursor: pointer;
    font-size: 14px;
    margin-bottom: 8px;
    border-bottom: 1px solid #2a44d4;
}

.hidden-input {
    display: none;
}

.preview-container {
    position: relative;
    width: 100%;
    height: 100%;
}

.preview-image {
    width: 100px;
    height: 100px;
    object-fit: contain;
    border-radius: 8px;
}

.replace-btn {
    position: absolute;
    top: 8px;
    right: 8px;
}
</style>
