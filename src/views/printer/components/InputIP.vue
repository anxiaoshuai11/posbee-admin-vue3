<template>
    <div class="d-flex align-items-end">
        <b-form-input ref="ipA" v-model="ipA" class="w-input" maxLength="3" onkeyup="value = value.replace(/[^\d]/g, '')" @keydown="(val) => keydownLimitNumber(val, 'ipB')" />
        <div class="point"></div>
        <b-form-input ref="ipB" v-model="ipB" class="w-input" maxLength="3" @keydown="(val) => keydownLimitNumber(val, 'ipC')" onkeyup="value = value.replace(/[^\d]/g, '')" />
        <div class="point"></div>
        <b-form-input ref="ipC" v-model="ipC" maxLength="3" class="w-input" @keydown="(val) => keydownLimitNumber(val, 'ipD')" onkeyup="value = value.replace(/[^\d]/g, '')" />
        <div class="point"></div>
        <b-form-input ref="ipD" v-model="ipD" class="w-input" maxLength="3" @keydown="(val) => keydownLimitNumber(val)" onkeyup="value = value.replace(/[^\d]/g, '')" />
    </div>
</template>

<script>
export default {
    props: {
        ip: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            ipA: null,
            ipB: null,
            ipC: null,
            ipD: null,
            isFirst: false
        };
    },
    computed: {
        printerIp() {
            // 处理空值的情况，确保格式正确
            const parts = [this.ipA, this.ipB, this.ipC, this.ipD].filter(Boolean);
            return parts.join('.');
        }
    },
    watch: {
        ipA(newVal) {
            if (this.isFirst) {
                return;
            }
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipB'].focus();
            }
        },
        ipB(newVal, oldVal) {
            if (this.isFirst) {
                return;
            }
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipC'].focus();
            } else if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipA'].focus();
            }
        },
        ipC(newVal, oldVal) {
            if (this.isFirst) {
                return;
            }
            if (/^[\d]+$/.test(newVal) && String(newVal).length === 3) {
                this.$refs['ipD'].focus();
            } else if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipB'].focus();
            }
        },
        ipD(newVal, oldVal) {
            if (this.isFirst) {
                return;
            }
            if (String(oldVal).length > 0 && String(newVal).length === 0) {
                this.$refs['ipC'].focus();
            }
        },
        printerIp(val) {
            this.$emit('update:ip', val);
        },
        ip: {
            handler(newVal) {
                //首次赋值不自动聚焦光标
                this.isFirst = true;
                let list = newVal ? newVal.split('.') : [];
                this.ipA = list[0] ? list[0] : null;
                this.ipB = list[1] ? list[1] : null;
                this.ipC = list[2] ? list[2] : null;
                this.ipD = list[3] ? list[3] : null;
                this.$nextTick(() => {
                    this.isFirst = false;
                });
            },
            immediate: true
        }
    },
    methods: {
        keydownLimitNumber(event, type) {
            if (['Enter', '.'].includes(event.key)) {
                if (type) {
                    this.$refs[type].focus();
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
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
