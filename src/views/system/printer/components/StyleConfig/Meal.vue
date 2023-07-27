<template>
    <AppCollapse>
        <AppCollapseItem isVisible @visible="visibleChange">
            <template slot="header">
                <AppCollapseHeader title="餐品信息" :contraction="contraction"></AppCollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox
                        v-model="isCheckAll"
                        :indeterminate="indeterminate"
                        @change="checkAllChange"
                    >餐品信息
                    </b-form-checkbox>
                    <div class="d-flex flex-wrap mt-20 mb-40">
                        <b-form-checkbox
                            class="ml-40"
                            v-for="(item, index) in mealOptions"
                            v-model="mealChecked"
                            :value="item.value"
                            :key="index"
                            @change="mealChangeFun"
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import AppCollapseHeader from './AppCollapseHeader'
    import {mealOptions} from '@/dictionary/printer'
    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            AppCollapseHeader
        },
        data() {
            this.mealOptions = mealOptions
            return {
                contraction: true,
                mealChecked: [],
            }
        },
        computed: {
            isCheckAll: {
                get() {
                    const {mealChecked, mealOptions} = this
                    return mealChecked.length === mealOptions.length
                },
                set(val) {
                    if(val) {
                        this.mealChecked = this.mealOptions.map(item => item.value)
                    }
                }
            },
            indeterminate() {
                const {mealChecked, mealOptions} = this
                return Boolean(mealChecked.length && mealChecked.length < mealOptions.length)
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.mealChecked = this.defaultMeal =  mealOptions.map(item => item.value)
            }else if(mode === 'kitchen') {
                let list = mealOptions.filter(item => item.value !== 'mealPrice')
                this.mealChecked = this.defaultMeal = list.map(item => item.value)
            }else if(mode === 'tag') {

            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            checkAllChange(val) {
                if(!val) {
                    this.mealChecked = []
                }
                this.$bus.$emit('updateTicketConfig', 'meal', {
                    showPart: val
                })
            },
            mealChangeFun(val) {
                this.defaultMeal.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'meal', {
                        [key]: val.includes(key)
                    })
                })
                this.$bus.$emit('updateTicketConfig', 'meal', {
                    showPart: val.length !== 0
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .titleWrp{
        height: 64px;
        border-bottom: 1px solid #e6e6e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .contraction{
        transform: rotate(-90deg);
    }
</style>
