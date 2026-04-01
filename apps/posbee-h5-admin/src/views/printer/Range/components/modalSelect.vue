<template>
    <div class="model-box" v-show="currentScheme.type == 2" v-clickoutside="handlerClose">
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
                <div style="color: red" v-show="item.tip">{{ item.tip }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import clickoutside from 'element-ui/src/utils/clickoutside';
export default {
    directives: { clickoutside },
    computed: {
        ...mapState('printer', ['rangeModalType', 'currentScheme']),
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
                    tip: this.$t('complxstaionTip'),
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
        handlerClose() {
            this.show = false;
        },
        async changeType(item) {
            // 切简洁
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
                // 要切复杂 说明当前在简单
                const data = await this.$store.dispatch('printer/loadSimpleDatas');
                const { groups, meals, modifiers, modifierGroups } = data;
                if (groups.length == 0 && meals.length == 0 && modifiers.length == 0 && modifierGroups.length == 0) {
                    this.changeModal(item);
                } else {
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
        width: 250px;
        top: 25px;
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
