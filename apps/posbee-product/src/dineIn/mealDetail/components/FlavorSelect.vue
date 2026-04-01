<template>
    <div class="select-container" :style="styles" role="button" @click.stop="onClick">
        <div class="select-input">
            <div class="input-text" v-html="inputText"></div>
            <img class="select-icon" src="@/assets/images/common/new_ui_arrow_right.svg" alt="select icon" />
        </div>
        <div class="select-list" v-show="show" style="overflow-y: auto">
            <CheckList :options="optionList" v-bind="$attrs" @change="checkboxChange"></CheckList>
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import CheckList from './CheckList.vue';
import { useMealStore } from '@/store/meal';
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
        activeSelectId() {
            return useMealStore().activeSelectId;
        },
        inputText() {
            if (this.checkeIdList.length > 0) {
                return this.optionList
                    .filter((item) => this.checkeIdList.includes(item.id))
                    .map((item) => {
                        if (item.price) {
                            return `${item.name} <span style="color: red">($${numberFilter(item.price)})</span>`;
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
        checkboxChange(event) {
            this.checkeIdList = event;
            this.$emit('change', event);
        },
        onClick() {
            if (this.show) {
                this.close();
            } else {
                useMealStore().setActiveSelectId(this.selectId);
            }
        },
        close() {
            useMealStore().setActiveSelectId(null);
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
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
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
    top: calc(100% + 20px);
    left: 0;
    width: 100%;
    max-height: calc(48px * 8);
    background: #ffffff;
    box-shadow: 0 3px 5px 0 rgba($color: #000000, $alpha: 0.1);
    border-radius: 15px;
    padding: 0 10px;
    box-sizing: border-box;
}

.select-list::after {
    content: '';
    position: absolute;
    top: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 0;
    height: 0;
    border-left: 8px solid transparent;
    border-right: 8px solid transparent;
    border-bottom: 8px solid #fff;
}
</style>
