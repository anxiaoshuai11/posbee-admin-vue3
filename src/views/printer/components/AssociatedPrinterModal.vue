<template>
    <Modal v-model="visible" size="md" :title="$t('associatePrinter')" @confirm="confirm" @cancel="visible = false">
        <div class="ipWrp my-40">
            <div>{{ $t('printerIpAddress') }}</div>
            <div class="d-flex align-items-end mt-12">
                <b-form-input ref="ipA" v-model="ipA" class="w-input" maxLength="3" onkeyup="value = value.replace(/[^\d]/g, '')" @keydown="(val) => keydownLimitNumber(val, 'ipB')" />
                <div class="point"></div>
                <b-form-input ref="ipB" v-model="ipB" class="w-input" maxLength="3" @keydown="(val) => keydownLimitNumber(val, 'ipC')" onkeyup="value = value.replace(/[^\d]/g, '')" />
                <div class="point"></div>
                <b-form-input ref="ipC" v-model="ipC" maxLength="3" class="w-input" @keydown="(val) => keydownLimitNumber(val, 'ipD')" onkeyup="value = value.replace(/[^\d]/g, '')" />
                <div class="point"></div>
                <b-form-input ref="ipD" v-model="ipD" class="w-input" maxLength="3" @keydown="(val) => keydownLimitNumber(val)" onkeyup="value = value.replace(/[^\d]/g, '')" />
            </div>
            <small class="text-danger" v-show="showFromRule">{{ $t('ipAddressRequired') }}</small>
        </div>
    </Modal>
</template>

<script>
import { printing_update } from '@/api/modules/printer';
import { mapState } from 'vuex';

export default {
    props: {
        id: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            ipA: null,
            ipB: null,
            ipC: null,
            ipD: null,
            showFromRule: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.ipA = null;
                this.ipB = null;
                this.ipC = null;
                this.ipD = null;
                this.showFromRule = false;
            }
        },
        ipA(newVal) {
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipB'].focus();
            }
        },
        ipB(newVal, oldVal) {
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipC'].focus();
            } else if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipA'].focus();
            }
        },
        ipC(newVal, oldVal) {
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipD'].focus();
            } else if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipB'].focus();
            }
        },
        ipD(newVal, oldVal) {
            if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipC'].focus();
            }
        }
    },
    methods: {
        confirm({ hideModal, showSubmitLoading }) {
            if (!this.ipA || !this.ipB || !this.ipC || !this.ipD) {
                this.showFromRule = true;
                return;
            }
            this.showFromRule = false;
            showSubmitLoading(true);
            let data = {
                id: this.id,
                merchantId: this.merchantDetail.merchantId,
                printerIp: `${this.ipA}.${this.ipB}.${this.ipC}.${this.ipD}`,
                printerType: 1
            };
            printing_update(data).then((_) => {
                hideModal();
                showSubmitLoading(false);
                this.$bus.$emit('productPrintingList');
                this.$message.success();
            });
        },
        keydownLimitNumber(event, type) {
            if (event.key === 'Enter' || event.key === '.') {
                if (type) {
                    this.$refs[type].focus();
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.ipWrp {
    width: fit-content;
}

.w-input {
    width: 24%;
}

.point {
    width: 4px;
    height: 4px;
    background-color: #000000;
    border-radius: 50%;
    margin-bottom: 8px;
    margin-left: 4px;
    margin-right: 4px;
}
</style>
