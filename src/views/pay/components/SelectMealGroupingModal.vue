<template>
    <Modal v-model="visible" :title="title" @confirm="confirm" @cancel="close">
        <div class="tab-box" v-loading="loading">
            <TreeCheck
                v-for="(item, index) in options"
                :key="item.id"
                :treeData="item"
                @change="treeChange($event, index)"
            ></TreeCheck>
        </div>
    </Modal>
</template>

<script>
import TreeCheck from './TreeCheck.vue'
export default {
    name: 'SelectMealGroupingModal',
    components: { TreeCheck },
    props: {
        title: {
            type: String,
            default: '',
        },
        groupingData: {
            type: Array,
            default: () => [],
        },
    },
    data() {
        return {
            visible: false,
            loading: false,
            options: [],
        }
    },
    watch: {
        groupingData: {
            handler(newVal) {
                this.options = [...newVal]
            },
            immediate: true,
        },
    },
    methods: {
        open() {
            this.visible = true
        },
        close() {
            this.visible = false
        },
        confirm() {
            const newList = this.options.map((item) => {
                const newItem = { ...item }

                newItem.childMenuList = this.handleShowList(newItem.childMenuList)
                newItem.childMenuList = this.flattenMenuArray(newItem.childMenuList).filter((item) => item.check)
                return newItem
            })
            this.$emit('confirm', newList)
            this.close()
        },
        treeChange(data, index) {
            this.options.splice(index, 1, data)
        },
        // 处理分组显示
        handleShowList(arr) {
            return arr.map((item) => {
                // 如果勾选一级需要隐藏二级
                let newItem = { ...item }
                if (newItem.hasOwnProperty('childMenuList')) {
                    newItem.childMenuList = newItem.childMenuList.map((val) => ({ ...val, isShow: !newItem.check }))
                }
                newItem.isShow = newItem.check

                return newItem
            })
        },
        // 扁平化数组
        flattenMenuArray(menuArray) {
            let flatArray = []

            function flatten(menuItem) {
                flatArray.push(menuItem)
                if (menuItem.childMenuList) {
                    menuItem.childMenuList.forEach(flatten)
                }
            }

            menuArray.forEach(flatten)
            return flatArray
        },
    },
}
</script>

<style lang="scss" scoped>
.tab-box {
    width: inherit;
    max-height: 400px;
    overflow-y: scroll;
}
.meal-box {
    padding: 12px 20px;
    background: #f3f2f7;
}
.first-box {
    padding: 12px 85px 12px 45px;
    border-bottom: 1px solid #f3f2f7;
}
.second-box {
    padding: 12px 90px;
}
.icon-box {
    transition: transform 0.3s ease;
}
.rotate90 {
    transform: rotate(90deg);
}
</style>
