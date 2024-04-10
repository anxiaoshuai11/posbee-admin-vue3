<template>
    <div class="list-container">
        <div
            :class="active === null && 'active-group-item'"
            class="groups-item w-100 cursor-pointer d-flex align-items-center justify-content-between"
            @click="onClick"
        >
            <div style="font-weight: bold">
                {{ $t('allCategories') }}
                <span>({{totalText}})</span>
            </div>
        </div>
        <vue-perfect-scrollbar id="group-body">
            <div
                v-for="(item, index) in countList"
                :key="item.id"
                :class="active === item.id && 'active-group-item'"
                class="w-100 cursor-pointer groups-item d-flex align-items-center justify-content-between"
                @click="onClick(item)"
            >
                <div class="d-flex align-items-center">
                    <div @click.stop>
                        <b-form-checkbox
                            :checked="item.check"
                            :indeterminate="item.indeterminate"
                            @change="(val) => onChange(val, item)"
                        />
                    </div>
                    <div class="groups-name">
                        {{ item.name }}
                    </div>
                    <span style="color: #695aff; margin-left: 4px">({{ handleNum(item, index) }})</span>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>
<script>
export default {
    name: 'FlavorToppingList',
    props: {
        list: {
            type: Array,
            default: () => [],
        },
        checkedItems: {
            type: Array,
            default: () => [],
        },
        isCount: {
            type: Boolean,
            default: false,
        },
    },
    data() {
        return {
            active: null,
            countList: [],
        }
    },
    computed: {
        // 餐品总数
        total() {
            return this.countList.reduce((acc,current)=>acc + current.num,0)
        },
        // 已选择的餐品总数
        checkTotal() {
            return this.countList.reduce((acc,current)=>acc + current.checkNum,0)
        },
        // 显示的选择数量文本
        totalText() {
            if (this.checkTotal>0) {
                return `${this.checkTotal}/${this.total}`
            }
            return this.total
        }
    },
    watch: {
        checkedItems: {
            handler(newVal) {
                if (!this.isCount) return
                this.countList = this.list.map((item) => {
                    item.checkNum = newVal.filter((val) => val.materialId === item.id).length
                    return item
                })
            },
        },
    },
    methods: {
        onClick(item) {
            this.active = item.id ?? null
            this.$emit('click', this.active)
        },
        onChange(val, item) {
            this.$emit('change', val, item)
        },
        handleNum(val, index) {
            const item = this.isCount ? this.countList[index] : val
            return this.isCount ? `${item.checkNum}/${item.num}` : item.num
        },
    },
}
</script>
<style scoped lang="scss">
#group-body {
    width: inherit;
}

.list-container {
    width: 200px;
    height: 400px;
    display: flex;
    flex-flow: column;
    border-right: 1px solid #e6e6e6;
}

.groups-item {
    height: 48px;
    padding: 16px 12px;
    border-bottom: 1px solid #e6e6e6;
}

.groups-name {
    width: fit-content;
    word-break: break-word;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2; /* 这里是超出几行省略 */
    overflow: hidden;
}

.active-group-item {
    background-color: #6a59fc2f;
}
</style>
