<template>
    <Modal v-model="localVisible" :title="$t('addAllTag')" :hideFooter="true">
        <!-- 进度条 -->
        <div class="mt-3 mb-3" v-show="result.progress < 100">
            <p class="mb-2">{{ $t('waitInfoImport') }}</p>
            <b-progress :value="`${result.progress}%`" show-value animated height="20px" />
        </div>
        <div class="success-no-table" v-show="result.progress == 100">
            <i class="el-icon-success fs-32 mb-24"></i>
            <div class="fs-24 mb-24">{{ $t('importComplete') }}</div>
            <div
                class="mb-24"
                v-html="
                    langReplace($t('newTotalImportItems'), [
                        { num: result.successCount, changeColor: true, color: 'red' },
                        { double: result.successCount > 1 ? 's' : '', changeColor: false }
                    ])
                "
            ></div>
            <b-button class="mt-90" variant="primary" @click="closeModal">{{ $t('closeModals') }}</b-button>
        </div>
    </Modal>
</template>
<script>
import { tag_import_stage } from '@/api/modules/product';
export default {
    props: {
        taskId: {
            type: String,
            default: ''
        },
        visible: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            localVisible: false,
            result: {
                progress: 0
            }
        };
    },
    watch: {
        visible(newVal) {
            this.localVisible = newVal;
            if (newVal) {
                this.tagImportStage(this.taskId);
            }
        },
        localVisible(newVal) {
            this.$emit('update:visible', newVal);
        }
    },
    methods: {
        //轮询查看状态
        tagImportStage(taskId) {
            const vm = this;
            tag_import_stage(taskId)
                .then((res) => {
                    this.result = res;
                    console.log('res', res);
                    if (res.progress == 100) {
                    } else {
                        setTimeout(() => {
                            vm.tagImportStage(taskId);
                        }, 2000);
                    }
                })
                .catch((err) => {});
        },
        closeModal() {
            this.localVisible = false;
            this.$emit('close');
        }
    }
};
</script>
<style lang="scss" scoped>
.success-no-table {
    margin: 50px auto 50px auto;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.border-b {
    border-bottom: solid 1px #e6e6e6;
}
.num-not-import {
    font-size: 24px;
    color: #eb7937;
}
.info-not-import {
    color: #999999;
}
</style>
