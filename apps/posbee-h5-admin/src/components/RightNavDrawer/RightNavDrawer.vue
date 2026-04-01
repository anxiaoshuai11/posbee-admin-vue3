<template>
    <div @click.stop>
        <b-sidebar :visible="isCustomizerOpen" bg-variant="white" right no-header shadow>
            <div class="pl-32 pt-32 pl-xs-24">
                <div class="color999 mb-16">{{ $t('directory') }}</div>
                <a href="javascript:void(0);" v-for="(item, index) in position" :key="index">
                    <div ref="position" class="position color333 mb-16" :class="item.active ? 'position-active' : ''" @click.stop="scrollToFun(index)">
                        <div v-if="item.secondTitle" class="secondTitle">{{ item.label }}</div>
                        <div v-else>{{ item.label }}</div>
                    </div>
                </a>
            </div>
        </b-sidebar>
        <div class="flex-btn">
            <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="btn-icon" @click.stop="openSlideNav">
                <feather-icon icon="AlignLeftIcon" size="16" />
            </b-button>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        //高亮的id
        positionId: {
            type: String,
            default: ''
        },
        positionArr: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            isCustomizerOpen: false,
            position: [
                // {id: 'takeNum', label: '排队取号消息', active: false},
            ]
        };
    },
    mounted() {
        document.body.addEventListener('click', () => {
            this.isCustomizerOpen = false;
        });
    },
    watch: {
        positionId(newVal) {
            this.position = this.position.map((item) => {
                item.active = false;
                if (item.id === newVal) {
                    item.active = true;
                }
                return item;
            });
        },
        positionArr: {
            handler(newVal) {
                this.position = newVal;
            },
            immediate: true
        }
    },
    methods: {
        openSlideNav() {
            this.isCustomizerOpen = true;
        },
        scrollToFun(index) {
            this.position = this.position.map((obj, i) => {
                obj.active = false;
                if (index === i) {
                    let ele = document.getElementById(obj.id);
                    const appContent = document.getElementsByClassName('app-content')[0];
                    ele && appContent.scrollTo({ top: ele.offsetTop - 100, behavior: 'smooth' });
                    obj.active = true;
                }
                return obj;
            });
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-select.scss';
</style>

<style lang="scss" scoped>
@import '~@core/scss/base/bootstrap-extended/include';
@import '~@core/scss/base/components/variables-dark';

::v-deep .b-sidebar {
    width: 17rem;
}

.position {
    cursor: pointer;
}

.position-active {
    color: #695aff;
}

.secondTitle {
    padding-left: 1.1rem;
}

.flex-btn {
    position: fixed;
    bottom: 8rem;
    right: 30px;
    z-index: 99;
}
</style>
