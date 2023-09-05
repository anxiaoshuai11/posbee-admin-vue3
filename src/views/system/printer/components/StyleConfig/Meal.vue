<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('mealInformation')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox
                        v-model="isCheckAll"
                        :indeterminate="indeterminate"
                        @change="checkAllChange"
                    >{{$t('mealInformation')}}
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
    import CollapseHeader from './CollapseHeader'
    import {mealOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'
    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            CollapseHeader
        },
        data() {
            this.mealOptions = mealOptions
            this.defaultMeal =  mealOptions.map(item => item.value)
            return {
                contraction: true,
                defaultVisible: true,
                mealChecked: [],
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail', 'submitParams']),
            isCheckAll: {
                get() {
                    const {mealChecked, mealOptions} = this
                    return mealChecked.length === mealOptions.length
                },
                set(val) {
                    if(val) {
                        this.mealChecked = mealOptions.map(item => item.value)
                    }
                }
            },
            indeterminate() {
                const {mealChecked, mealOptions} = this
                return Boolean(mealChecked.length && mealChecked.length < mealOptions.length)
            }
        },
        watch: {
            schemeDetail(newVal) {
                const {extendJson} = newVal
                if(extendJson?.mealChecked) {
                    //编辑回填
                    this.mealChecked = extendJson.mealChecked
                }
                if(!this.mealChecked.length) {
                    this.defaultVisible = false
                    this.contraction = false
                }
            },
            mealChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.mealChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.mealChecked = this.defaultMeal
            }else if(mode === 'kitchen') {
                this.mealChecked = ['quantity', 'mealName']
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
                let obj = {}
                this.defaultMeal.map(key => {
                    obj[key] = val
                })
                this.$bus.$emit('updateTicketConfig', 'meal', {
                    showPart: val,
                    ...obj
                })
            },
            mealChangeFun(val) {
                let obj = {}
                this.defaultMeal.map(key => {
                    obj[key] = val.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'meal', {
                    showPart: val.length !== 0,
                    ...obj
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
