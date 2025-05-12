<template>
    <div class="model-box" v-show="currentScheme.type == 2">
        <div class="model" @click="show = !show">
            {{ title }}
            <i class="el-icon-arrow-down"></i>
        </div>
        <div class="popup" v-show="show">
            <div class="popup-item" v-for="item in selectList" :key="item.value" @click="changeType(item)">
                <div class="popup-header d-flex align-items-center">
                    <div>{{ item.title }}</div>
                    <i v-show="item.value == rangeModalType" class="el-icon-check" style="color: #7367f0; font-weight: bold"></i>
                </div>
                {{ item.desc }}
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
export default {
    computed: {
        ...mapState('printer', ['rangeModalType', 'isOperate', 'currentScheme']),
        title() {
            return this.selectList.find((item) => item.value == this.rangeModalType).title;
        }
    },
    data() {
        return {
            show: false,
            selectList: [
                {
                    value: 1,
                    title: this.$t('simpleModal'),
                    desc: this.$t('simpleModalTips')
                },
                {
                    value: 0,
                    title: this.$t('complexModal'),
                    desc: this.$t('complexModalTips')
                }
            ]
        };
    },
    methods: {
        changeModal(item) {
            this.$store.commit('printer/SET_KEYWORD', '');
            this.$store.commit('printer/SET_RANGE_TYPE', item.value);
            this.show = false;
        },
        changeType(item) {
            if (item.value == 1) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('changeSimpleModalOrNot'),
                    content: this.$t('changeSimpleModalTip'),
                    confirmText: this.$t('changeSimpleModal'),
                    confirmCallback: ({ hideModal }) => {
                        hideModal();
                        this.changeModal(item);
                    }
                });
            } else {
                if (this.isOperate) {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        title: this.$t('confirmTitle'),
                        content: this.$t('confirmChangeComplexModal'),
                        confirmText: this.$t('printerConfirmText'),
                        cancelText: this.$t('printerCancelText'),
                        confirmCallback: ({ hideModal }) => {
                            hideModal();
                            this.changeModal(item);
                        }
                    });
                } else {
                    this.changeModal(item);
                }
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.model-box {
    position: relative;
    .model {
        cursor: pointer;
    }
    .popup {
        position: absolute;
        background: #fff;
        padding: 15px 20px;
        z-index: 999;
        width: 200px;
        right: 0;
        border-radius: 5px;
        box-shadow: 0 5px 25px rgba(34, 41, 47, 0.1);
        .popup-item {
            border-bottom: 1px solid #ebebeb;
            padding-bottom: 10px;
            margin-bottom: 10px;
            color: gray;
            font-size: 13px;
            line-height: 25px;
            &:nth-last-of-type(1) {
                border-bottom: 0;
                padding-bottom: 0;
                margin-bottom: 0;
            }
            .popup-header {
                justify-content: space-between;
                font-size: 16px;
                color: #333;
                margin-bottom: 5px;
            }
        }
    }
}
</style>
