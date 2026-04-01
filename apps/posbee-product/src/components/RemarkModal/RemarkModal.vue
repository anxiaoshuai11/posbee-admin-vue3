<template>
    <Modal :value="visible" @input="visible = $event" :title="$t('modifyRemarks')" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn">
        <template #content>
            <div class="contentWrp" @click.stop>
                <textarea
                    class="contentWrp-textarea"
                    maxlength="100"
                    v-model="remark"
                    :placeholder="$t('enterRemarks')"
                ></textarea>
                <div class="contentWrp--fastWrp" v-if="merchantInfo.fastNoteEnable">
                    <div class="contentWrp--fastWrp-item" role="button" @click.stop="fastClick(item.name)" v-for="(item, index) in quickTabList" :key="index">
                        {{ item.name }}
                    </div>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import { useMainStore } from '@/store';

export default {
    props: {
        text: {
            type: String,
            default: ''
        },
        quickTabList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            remark: '',
            cancelBtn: {
                text: this.$t('cancel'),
                callback: this.cancelBtnFun
            },
            confirmBtn: {
                text: this.$t('save'),
                callback: this.confirmBtnFun
            }
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
    },
    mounted() {
        this.remark = this.text;
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.remark = '';
            }
        },
        remark(newVal) {}
    },
    methods: {
        cancelBtnFun() {
            this.visible = false;
        },
        confirmBtnFun() {
            this.visible = false;
            this.$emit('BtnFun', this.remark);
        },
        fastClick(text) {
            //封号；需要分大小写
            //需要判断加上${text};的长度是否超过最大值
            if (this.remark.length + text.length + 1 < 100) {
                this.remark += `${text};`;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.contentWrp {
    width: 100%;
    padding: 32px 16px 22px 16px;
    box-sizing: border-box;

    &-textarea {
        width: 100%;
        min-height: 140px;
        margin-bottom: 20px;
        border-radius: 10px;
        padding: 10px;
        box-sizing: border-box;
        font-size: 16px;
        border: 1px solid #dcdcdf;
    }

    &--fastWrp {
        width: 100%;
        display: flex;
        flex-wrap: wrap;

        &-item {
            width: fit-content;
            height: 25px;
            display: flex;
            align-items: center;
            border: 1px solid #e6e6e6;
            color: #333333;
            padding: 0 12px;
            font-size: 12px;
            margin-bottom: 10px;
            margin-right: 10px;
        }
    }
}
</style>
