<template>
    <Modal v-model="visible" title="Confirm Your Information" :cancelBtn="cancelBtn" :confirmBtn="confirmBtn" :mode="false">
        <template #content>
            <div class="modal-content">
                <div class="info">
                    <div>
                        <span class="label mr-10">Your number:</span>
                        <span class="label font-weight-bold">+1{{ phoneFormat(mobile) }}</span>
                    </div>
                    <div class="mt-20">
                        <span class="label mr-10">Your name:</span>
                        <span class="label font-weight-bold">{{ username }}</span>
                    </div>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import { phoneFormat } from '@/utils/index';

export default {
    name: 'ConfirmModal',
    props: {
        mobile: {
            type: [String, Number],
            default: ''
        },
        username: {
            type: [String],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            cancelBtn: {
                text: this.$t('cancel'),
                callback: () => {
                    this.visible = false;
                }
            },
            confirmBtn: {
                text: this.$t('confirm'),
                callback: () => {
                    this.$emit('confirm');
                }
            }
        };
    },
    methods: {
        phoneFormat
    }
};
</script>

<style scoped lang="scss">
.modal-content {
    width: 100%;
    padding: 20px 15px 0 15px;
    box-sizing: border-box;
    .info {
        background-color: #f5f5f8;
        border-radius: 10px;
        padding: 12px 10px;
        .label {
            color: #333333;
            font-size: 14px;
        }
        .font-weight-bold {
            font-weight: bold;
        }
    }
    .mr-10 {
        margin-right: 5px;
    }
    .mt-20 {
        margin-top: 10px;
    }
}
</style>
