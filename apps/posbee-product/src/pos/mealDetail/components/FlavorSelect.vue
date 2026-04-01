<template>
    <div class="select-container" :style="styles" role="button" @click.stop="onClick">
        <div class="select-input">
            <div class="input-text" v-html="inputText"></div>
            <img class="select-icon" src="@/assets/images/common/new_ui_arrow_right.svg" alt="select icon" />
        </div>
        <!-- v-show="show && singleShow" -->
        <div class="select-list" v-if="show" role="listbox">
            <CheckList :options="optionList" v-bind="$attrs" @change="checkboxChange"></CheckList>
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import CheckList from './CheckList.vue';
import { useMealStore } from '@/store/meal'
export default {
    name: 'FlavorSelect',
    components: {
        CheckList
    },
    props: {
        optionList: {
            type: Array,
            default: () => []
        },
        selectId: {
            type: Number
        }
    },
    data() {
        return {
            checkeIdList: []
        };
    },
    computed: {
        activeSelectId() { return useMealStore().activeSelectId },
        inputText() {
            if (this.checkeIdList.length > 0) {
                return this.optionList
                    .filter((item) => this.checkeIdList.includes(item.id))
                    .map((item) => {
                        if (item.price) {
                            return `${item.name} <text style="color: red">(${numberFilter(item.price)})</text>`;
                        } else {
                            return `${item.name}`;
                        }
                    })
                    .join(' / ');
            }
            return this.$t('pleaseSelect');
        },
        styles() {
            const color = this.checkeIdList.length > 0 ? '#333333' : '#999999';
            return {
                '--color': color
            };
        },
        show() {
            return this.selectId === this.activeSelectId;
        }
    },
    watch: {
        optionList: {
            handler(newVal) {
                this.checkeIdList = newVal.filter((item) => item.quantity).map((item) => item.id);
            },
            deep: true,
            immediate: true
        }
    },
    mounted() {
        const _this = this;
        document.addEventListener('click', (e) => {
            if (e.target.className !== 'select-container') {
                this.close();
            }
        });
    },
    beforeUnmount() {
        window.removeEventListener('click', () => {}, true);
    },
    methods: {
        setActiveSelectId(...args) { return useMealStore().setActiveSelectId(...args) },
        checkboxChange(event) {
            this.checkeIdList = event;
            this.$emit('change', event);
        },
        onClick() {
            if (this.show) {
                this.close();
            } else {
                this.setActiveSelectId(this.selectId);
            }
        },
        close() {
            this.setActiveSelectId(null);
        }
    }
};
</script>

<style lang="scss" scoped>
.select-container {
    position: relative;
    padding: 5px 10px;
    width: 100%;
    box-sizing: border-box;
    border-radius: 4px;
    color: var(--color);
    font: var(--normal-font);
    font-size: 14px;
}

.select-input {
    @include space-between;

    .input-text {
        width: fit-content;
        /* 获取具体宽度，避免弹性盒子无限延长 */
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        /* 这里是超出几行省略 */
        overflow: hidden;
        overflow-wrap: break-word;
        white-space: break-word;
    }

    .select-icon {
        width: 18px;
        height: 18px;
    }
}

.select-list {
    position: absolute;
    z-index: 99;
    top: calc(100% + 25px);
    left: 0;
    width: 100%;
    max-height: calc(48px * 8);
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    background: #ffffff;
    box-shadow: 0 2.5px 5px 0 rgba($color: #000000, $alpha: 0.1);
    border-radius: 15px;
    padding: 0 10px;
    box-sizing: border-box;
}

.select-list::after {
    content: '';
    position: absolute;
    top: -7.5px; /* 设置三角形距离内容块的距离 */
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 7.5px solid transparent;
    border-right: 7.5px solid transparent;
    border-bottom: 7.5px solid #fff; /* 设置三角形的颜色，确保与背景色一致 */
}
</style>
