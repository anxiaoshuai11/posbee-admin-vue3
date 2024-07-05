<template>
    <div class="items flex-column bg-ffffff">
        <div v-for="(item, index) in options" :key="index">
            <div
                class="tab-item px-12 flex-row align-items-center justify-content-between"
                :class="{
                    'last-item': index === options.length - 1,
                    'bgF5F5FA font-700': item.type === 'all',
                    'label-item': item.type === 'label',
                    'cursor-pointer': item.type !== 'label'
                }"
                :key="selectArr.length"
                @click="changeMenuFun(item)"
            >
                <div class="flex-row align-items-center" :class="{ 'tab-item-label': item.type === 'item' }">{{ $t(item.label) }}</div>
                <div v-if="item.type === 'all'" class="tab-item-check flex-row justify-content-end align-items-center" @click="clickAllCheck">
                    <b-form-checkbox id="allCheck" :indeterminate="isIndeterminate" :checked="checkAll" @change="changeAllCheck" />
                </div>
                <div class="tab-item-check flex-row justify-content-end align-items-center" @click.stop v-if="item.type === 'item'" @click="clickCheckBox(item.id)">
                    <b-form-checkbox :id="`check-${item.id}`" :checked="selectArr.indexOf(item.id) !== -1" @change="changeCheckBox(item)" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        options: Array
    },
    data() {
        return {
            checkAll: false,
            selectArr: [],
            isIndeterminate: false,
            isClick: false
        };
    },
    watch: {
        selectArr: function (val) {
            const arr = val.filter((item) => item);
            this.changeIndeterminate(arr);
            const sendArr = [];
            this.options.forEach((item) => {
                if (this.selectArr.indexOf(item.id) !== -1) {
                    sendArr.push(item);
                }
            });
            //发送勾选的数组
            this.$emit('change', sendArr);
        }
    },
    methods: {
        clickCheckBox(id) {
            document.getElementById(`check-${id}`).click();
        },
        changeCheckBox(obj) {
            const index = this.selectArr.indexOf(obj.id);
            if (index === -1) {
                this.selectArr.push(obj.id);
            } else {
                this.selectArr.splice(index, 1);
            }
        },
        clickAllCheck() {
            document.getElementById('allCheck').click();
        },
        changeAllCheck(val) {
            if (val) {
                this.selectArr = this.options?.map((item) => item.type === 'item' && item.id);
            } else {
                this.selectArr = [];
            }
        },
        changeIndeterminate(arr) {
            const optionsLength = this.options?.filter((item) => item.type === 'item').length;
            this.checkAll = arr.length === optionsLength;
            this.isIndeterminate = arr.length < optionsLength && arr.length > 0;
        },
        changeMenuFun(obj) {
            if (this.selectArr.indexOf(obj.id) === -1) {
                return;
            }
            this.isClick = true;
            //需要滚动的高度
            let rollingHeight = obj.id === 2 ? 240 : 285;
            //滚动list的容器
            this.options = this.options.map((item) => {
                if (item.label === obj.label) {
                    let ele = document.getElementById(obj.label);
                    ele && document.getElementsByClassName('app-content')[0].scrollTo({ top: rollingHeight, behavior: 'smooth' });
                    setTimeout(() => {
                        this.isClick = false;
                    }, 500);
                }
                let tableItem = document.getElementById(item.label); //获取未匹配上的组件div
                rollingHeight += tableItem ? tableItem.offsetHeight : 0;
                return item;
            });
        }
    },
    created() {
        this.checkAll = true;
        this.changeAllCheck(true);
    }
};
</script>

<style lang="scss">
.items {
    border: 1px solid #e6e6e6;

    .tab-item {
        width: 236px;
        height: 44px;
        line-height: 20px;
        border-bottom: 1px solid #e6e6e6;
        font-size: 14px;
    }

    .tab-item-label {
        width: 180px;
        height: 100%;
    }

    .tab-item-label:hover {
        color: #696aff;
    }

    .tab-item-check {
        width: 40px;
        height: 100%;
    }

    .last-item {
        border: none;
    }

    .font-700 {
        font-weight: 700;
    }

    .label-item {
        color: #999;
        background-color: #f5f5f5;
    }
}
</style>
