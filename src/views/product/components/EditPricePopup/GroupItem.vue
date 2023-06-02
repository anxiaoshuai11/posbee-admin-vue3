<template>
    <div class="d-flex align-items-center justify-content-between min-h-60">
        <div class="d-flex align-items-center cursor-pointer" @click="$emit('toggle')">
            <b-form-checkbox
                v-if="!indeterminate"
                v-model="checked"
                :value="group.id"
                @change="checkAllGroupFun"
            >
            </b-form-checkbox>
            <b-form-checkbox
                v-if="indeterminate"
                :indeterminate="indeterminate"
                :value="group.id"
                @change="checkAllGroupFun"
            >
            </b-form-checkbox>
            <div class="ml-20">
                <ExpansionArrowSVG :class="group.contraction ? '' : 'arrow-up'"></ExpansionArrowSVG>
                <span class="ml-12">{{group.name}}</span>
            </div>
        </div>
    </div>
</template>

<script>
    import ExpansionArrowSVG from './ExpansionArrowSVG'

    export default {
        components: {
            ExpansionArrowSVG
        },
        props: {
            group: {
                type: Object,
                default: () => {
                }
            },
            tableChecked: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                checked: null,
                indeterminate: false,
                //该分组下所有的餐品id
                allMealIds: []
            }
        },
        watch: {
            tableChecked: {
                handler(newVal) {
                    this.$nextTick(() => {
                        const {allMealIds, group} = this
                        if (!allMealIds.length) {
                            return
                        }
                        if (!newVal.length) {
                            this.checked = null
                            this.indeterminate = false
                            return
                        }
                        //全选
                        if (allMealIds.every(item => newVal.includes(item))) {
                            this.indeterminate = false
                            this.checked = group.id
                            return
                        }
                        //选中部分
                        if (allMealIds.some(item => newVal.includes(item))) {
                            this.indeterminate = true
                            this.checked = null
                        } else {
                            //没有一个餐品选中时，父级全部取消勾选
                            this.checked = null
                            this.indeterminate = false
                        }
                    })
                },
                immediate: true
            },
            group: {
                handler(newVal) {
                    newVal.mealList?.map(item => {
                        this.allMealIds.push(item.mealId)
                    })
                    if (newVal.childMenuList?.length) {
                        this.checkMealFun(newVal.childMenuList)
                    }
                },
                immediate: true
            }
        },
        methods: {
            checkAllGroupFun(val) {
                this.$emit('checkGroup', {
                    groupId: this.group.id,
                    checked: typeof val === 'number'
                })
            },
            checkMealFun(arr) {
                arr.map(item => {
                    item.mealList?.map(item => {
                        this.allMealIds.push(item.mealId)
                    })

                    if (item.childMenuList?.length) {
                        this.checkMealFun(item.childMenuList)
                    }
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .arrow-up {
        transform: rotate(180deg);
    }
</style>
