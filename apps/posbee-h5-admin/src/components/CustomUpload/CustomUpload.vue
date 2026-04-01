<template>
    <div :class="customUploadClass" @click="triggerFileSelect" @dragover.prevent="handleDragOver" @dragleave.prevent="handleDragLeave" @drop.prevent="handleDrop">
        <input ref="fileInput" type="file" :accept="acceptString" style="display: none" :multiple="multiple" @change="handleFileSelect" />
        <template v-if="!loading">
            <div class="d-flex flex-column justify-content-center align-items-center" v-if="showEmpty && !$slots.content">
                <feather-icon size="40" icon="PlusIcon" class="upload-icon mb-12" />
                <div class="text-center font-small-4 color999" v-html="uploadTextHTML"></div>
            </div>
            <slot name="content"></slot>
            <div class="image-preview" v-if="uploadType === 'image' && imageUrl">
                <img :src="imageUrl" alt="Preview" class="preview-image" />
                <div class="preview-overlay">
                    <feather-icon icon="TrashIcon" size="24" style="color: #fff" @click="clearImage" />
                </div>
            </div>
            <template v-if="uploadType === 'file'">
                <div class="file-name" v-for="(item, index) in filesList" :key="index + item.size">
                    {{ item.name }}
                </div>
            </template>
        </template>
        <b-spinner variant="primary" :style="loadingStyle" v-if="loading" />
    </div>
</template>

<script>
//自定义上传组件（之后项目统一使用这个组件，不要用element）
export default {
    name: 'CustomUpload',
    props: {
        // 接受的文件类型，支持字符串（逗号分隔）或数组格式
        // 例如: "image/*" 或 "image/*,application/pdf" 或 ["image/*", "application/pdf"]
        accept: {
            type: [String, Array],
            default: 'image/*'
        },
        //是否支持多选
        multiple: {
            type: Boolean,
            default: false
        },
        //文件大小限制（MB）
        maxSize: {
            type: Number,
            default: 10
        },
        //上传框的文本（➕号下的提示文案）
        uploadText: {
            type: String,
            default: ''
        },
        //是否显示缩略图
        showThumbnail: {
            type: Boolean,
            default: true
        },
        //loading的大小
        loadingSize: {
            type: Number,
            default: 26
        }
    },
    data() {
        return {
            isDragOver: false,
            //图片预览URL
            imageUrl: null,
            filesList: [],
            loading: false
        };
    },
    computed: {
        loadingStyle() {
            return `width: ${this.loadingSize}px;height: ${this.loadingSize}px;`;
        },
        customUploadClass() {
            let list = [];
            if (this.$slots.content) {
                list.push('custom-upload-inline');
            } else {
                list.push('custom-upload');
            }
            if (this.isDragOver) {
                list.push('is-dragover');
            }
            return list;
        },
        uploadTextHTML() {
            //将文件拖到此处，或<em>点击上传</em>
            if (this.uploadText) {
                return this.uploadText;
            }
            //如果是图片则不显示➕号下的文案
            if (this.uploadType === 'image') {
                return '';
            }
            return `<span class="upload-text">${this.$t('importFile')}</span>`;
        },
        // 将 accept 转换为字符串格式（用于 input 的 accept 属性）
        acceptString() {
            if (Array.isArray(this.accept)) {
                return this.accept.join(',');
            }
            return this.accept;
        },
        //上传类型
        uploadType() {
            if (!this.accept || this.acceptString === '*') {
                return 'file'; // 默认文件类型
            }
            const acceptTypes = this.acceptString.split(',').map((type) => type.trim());
            // 图片相关的类型标识
            const imagePatterns = ['image/*', 'image/', '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg', '.ico'];
            // 检查是否所有类型都是图片类型
            const allImageTypes = acceptTypes.every((type) => {
                return imagePatterns.some((pattern) => {
                    if (pattern.endsWith('*') || pattern.endsWith('/')) {
                        return type.startsWith(pattern);
                    } else {
                        return type.toLowerCase().includes(pattern.toLowerCase());
                    }
                });
            });
            // 如果所有类型都是图片，返回 'image'，否则返回 'file'
            return allImageTypes ? 'image' : 'file';
        },
        //显示添加样式
        showEmpty() {
            return this.uploadType === 'image' ? !this.imageUrl : !this.filesList.length;
        }
    },
    methods: {
        showUploadLoading(val) {
            this.loading = val;
        },
        // 触发文件选择
        triggerFileSelect() {
            this.$refs.fileInput.click();
        },
        // 处理文件选择
        handleFileSelect(event) {
            const files = event.target.files;
            if (files && files.length > 0) {
                this.processFiles(Array.from(files));
            }
            // 清空input，以便可以重复选择同一文件
            event.target.value = '';
        },
        // 处理拖拽悬停
        handleDragOver(event) {
            event.preventDefault();
            this.isDragOver = true;
        },
        // 处理拖拽离开
        handleDragLeave(event) {
            event.preventDefault();
            this.isDragOver = false;
        },
        // 处理文件拖放
        handleDrop(event) {
            this.isDragOver = false;
            const files = event.dataTransfer.files;
            if (files && files.length > 0) {
                this.processFiles(Array.from(files));
            }
        },
        // 处理文件
        processFiles(files) {
            const fileList = this.multiple ? files : [files[0]];
            const validFiles = [];

            fileList.forEach((file) => {
                // 检查文件大小
                const fileSizeMB = file.size / 1024 / 1024;
                if (fileSizeMB > this.maxSize) {
                    //判断是否有自定义错误信息函数
                    if (this.$listeners['errorMessage']) {
                        this.$emit('errorMessage', { type: 'maxSize', value: this.maxSize });
                    } else {
                        let errorText = `${this.langReplace(this.$t('uploadFileSizeLimit'), [file.name, `${this.maxSize}MB`])}`;
                        this.$message.error(errorText);
                    }
                    return;
                }

                // 检查文件类型
                if (this.accept && !this.isFileTypeValid(file)) {
                    //判断是否有自定义错误信息函数
                    if (this.$listeners['errorMessage']) {
                        this.$emit('errorMessage', { type: 'fileType', value: this.accept });
                    } else {
                        let errorText = this.langReplace(this.$t('uploadFileTypeSupported'), [file.name]);
                        this.$message.error(errorText);
                    }
                    return;
                }
                validFiles.push(file);
            });
            // 触发上传事件
            if (validFiles.length > 0) {
                if (this.multiple) {
                    //多选
                    this.filesList = validFiles;
                } else {
                    //单选
                    this.filesList = [validFiles[0]];
                }

                // 如果是图片类型并且是单选，生成预览URL
                if (this.uploadType === 'image' && !this.multiple && this.showThumbnail) {
                    // 释放之前的URL，避免内存泄漏
                    if (this.imageUrl) {
                        URL.revokeObjectURL(this.imageUrl);
                    }
                    this.imageUrl = URL.createObjectURL(this.filesList[0]);
                }
                //多选返回数组，单选返回对象,
                this.$emit('upload', { files: this.multiple ? validFiles : validFiles[0], showUploadLoading: this.showUploadLoading });
            }
        },
        // 检查文件类型是否有效
        isFileTypeValid(file) {
            if (!this.accept || this.acceptString === '*') {
                return true;
            }

            const acceptTypes = this.acceptString.split(',').map((type) => type.trim());
            const fileName = file.name.toLowerCase();
            const fileType = file.type;

            return acceptTypes.some((acceptType) => {
                if (acceptType.startsWith('.')) {
                    // 扩展名匹配
                    return fileName.endsWith(acceptType.toLowerCase());
                } else if (acceptType.includes('/*')) {
                    // MIME类型通配符匹配，如 image/*
                    const baseType = acceptType.split('/')[0];
                    return fileType.startsWith(baseType + '/');
                } else {
                    // 精确MIME类型匹配
                    return fileType === acceptType;
                }
            });
        },
        // 清除图片预览
        clearImage(event) {
            event.stopPropagation();
            if (this.imageUrl) {
                URL.revokeObjectURL(this.imageUrl);
                this.imageUrl = null;
            }
            this.$emit('clear');
        }
    },
    beforeDestroy() {
        // 组件销毁前释放URL，避免内存泄漏
        if (this.imageUrl) {
            URL.revokeObjectURL(this.imageUrl);
        }
    }
};
</script>

<style scoped lang="scss">
.custom-upload-inline {
    width: fit-content;
    min-width: fit-content;
    height: fit-content;
    min-height: fit-content; /* 防止在 flex 等布局下被压缩，保证至少包住插槽内容 */
    display: inline-flex;
    align-items: center;
    justify-content: center;
}
.custom-upload {
    width: 100%;
    min-height: 180px;
    border: 1px solid #ebe9f1;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    cursor: pointer;
    background-color: #ffffff;
    transition: all 0.3s ease;

    &:hover {
        border-color: #7367f0;
        background-color: #f0f8ff;
    }

    &.is-dragover {
        border-color: #7367f0;
        background-color: #e6f7ff;
    }

    .upload-icon {
        color: #d9d9d9;
    }

    .image-preview {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 180px;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        border-radius: 4px;

        .preview-image {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .preview-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            z-index: 10;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease;
        }

        &:hover .preview-overlay {
            opacity: 1;
            pointer-events: auto;
        }
    }
}
</style>

<style lang="scss">
.custom-upload .upload-text {
    color: #999999;
    em {
        color: #7367f0 !important;
        font-style: normal;
    }
}
</style>
