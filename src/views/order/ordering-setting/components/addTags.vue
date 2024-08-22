<template>
    <div class="add-tag">
        <div :key="tag" v-for="(tag, index) in dynamicTags">
            <el-tag closable :disable-transitions="true" v-if="index !== currentTag" @click="editTag(index, tag)" @close="handleClose(tag)">
                {{ tag }}
            </el-tag>
            <!-- 点击修改 -->
            <el-input
                class="input-new-tag"
                v-else
                v-model="editInput"
                :ref="`editTagInput_${index}`"
                size="small"
                :maxlength="!isEmail ? 10 : ''"
                @keyup.enter.native="handleEditInputConfirm"
                @blur="handleEditInputConfirm"
            ></el-input>
        </div>
        <el-input
            class="input-new-tag"
            v-if="inputVisible"
            v-model="inputValue"
            ref="saveTagInput"
            size="small"
            :maxlength="!isEmail ? 10 : ''"
            @keyup.enter.native="handleInputConfirm"
            @blur="handleInputConfirm"
        ></el-input>
        <el-button type="primary" plain v-if="!inputVisible && dynamicTags.length < 10" class="button-new-tag" @click="showInput">+ {{ isEmail ? $t('addEmail') : $t('addMobile') }}</el-button>
    </div>
</template>
<script>
export default {
    data() {
        return {
            dynamicTags: [],
            inputVisible: false,
            inputValue: '',
            currentTag: '',
            editInput: ''
        };
    },
    props: {
        isEmail: {
            type: Boolean,
            default: false
        },
        datas: {
            type: Array,
            default: []
        }
    },
    watch: {
        datas: {
            handler(newVal) {
                this.dynamicTags = newVal;
            }
        }
    },
    methods: {
        handleClose(tag) {
            this.dynamicTags.splice(this.dynamicTags.indexOf(tag), 1);
            this.$emit('confirm', this.dynamicTags);
        },

        showInput() {
            this.currentTag = '';
            this.inputVisible = true;
            this.$nextTick((_) => {
                this.$refs.saveTagInput.$refs.input.focus();
            });
        },

        handleInputConfirm() {
            let inputValue = this.inputValue;
            if (!inputValue) {
                this.inputVisible = false;
                return;
            }
            if (this.isEmail) {
                if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(inputValue)) {
                    this.dynamicTags.push(inputValue);
                    this.$emit('confirm', this.dynamicTags);
                } else {
                    this.$message.error($t('eamilAddressError'));
                }
            } else {
                if (/^\d{10}$/.test(inputValue)) {
                    this.dynamicTags.push(inputValue);
                    this.$emit('confirm', this.dynamicTags);
                } else {
                    this.$message.error(this.$t('phoneIncorrect'));
                }
            }
            this.inputVisible = false;
            this.inputValue = '';
        },
        handleEditInputConfirm() {
            let editInput = this.editInput;
            if (!editInput) {
                this.currentTag = '';
                return;
            }
            if (this.isEmail) {
                if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(editInput)) {
                    this.dynamicTags.splice(this.currentTag, 1, editInput);
                    this.currentTag = '';
                    this.$emit('confirm', this.dynamicTags);
                } else {
                    this.$message.error($t('eamilAddressError'));
                }
            } else {
                if (/^\d{10}$/.test(editInput)) {
                    this.dynamicTags.splice(this.currentTag, 1, editInput);
                    this.currentTag = '';
                    this.$emit('confirm', this.dynamicTags);
                } else {
                    this.$message.error(this.$t('phoneIncorrect'));
                }
            }
        },
        editTag(index, tag) {
            this.currentTag = index;
            this.editInput = tag;
            this.$nextTick((_) => {
                this.$refs[`editTagInput_${index}`][0].$refs.input.focus();
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.add-tag {
    flex: 1;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    .button-new-tag {
        height: 32px;
        line-height: 30px;
        padding-top: 0;
        padding-bottom: 0;
    }
    .input-new-tag {
        width: 114px !important;
        vertical-align: bottom;
    }
}
</style>
