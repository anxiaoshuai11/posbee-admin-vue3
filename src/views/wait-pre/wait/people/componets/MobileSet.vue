<template>
    <div class="pt-xs-12 pl-xs-20 pr-xs-20 pb-xs-32">
        <div v-for="(item, index) in peopleArr" :key="index">
            <div class="bgF5F5FA pt-xs-12 pl-xs-20 pr-xs-20 pb-xs-32">
                <!--人数规模名称-->
                <div class="mb-xs-12 font-weight-bolder">{{$t('namePopulationSize')}}</div>
                <b-form-input type="text" class="w-100 mb-xs-16" v-model="item.tableName"
                              :placeholder="$t('namePopulationSize')"/>
                <!--规模前缀-->
                <div class="mb-xs-12 font-weight-bolder">{{$t('scalePrefix')}}</div>
                <!--规模前缀-->
                <b-form-input type="text" class="w-100 mb-xs-16" v-model="item.serialName"
                              :placeholder="$t('scalePrefix')"/>
                <!--人数范围-->
                <div class="mb-xs-12 font-weight-bolder">{{$t('numberRange')}}</div>
                <!--人数范围-->
                <div class="w-100 d-flex align-items-center mb-xs-16">
                    <!--人数范围-->
                    <b-form-input type="number" class="w-50" v-model="item.minNum" :placeholder="$t('numberRange')"
                                  min="0"/>
                    <span class="pl-xs-16 pr-xs-16">—</span>
                    <!--人数范围-->
                    <b-form-input type="number" class="w-50" v-model="item.maxNum" :placeholder="$t('numberRange')"
                                  min="0"/>
                </div>
            </div>
            <b-button
                    v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                    variant="outline-danger"
                    class="w-100 mt-xs-12 mb-xs-20"
                    @click="deleteScaleFun(index)"
            >
                {{$t('delete')}}
            </b-button>
        </div>
        <div class="mt-20">
            <!--新增规模-->
            <b-button class="p-0" variant="flat-primary" @click="addScaleFun">+ {{$t('newScale')}}</b-button>
        </div>
        <div class="mt-40">
            <!--保存-->
            <b-button class="w-94" variant="primary" @click="saveBtn">{{$t('save')}}</b-button>
        </div>
    </div>
</template>

<script>
    import {
        wait_setting_party
    } from '@/api/modules/wait'
    import {mapState} from 'vuex'

    export default {
        props: {
            peopleSet: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                peopleArr: []
            }
        },
        computed: {
            ...mapState('user', ['userInfo'])
        },
        watch: {
            peopleSet: {
                handler(newVal) {
                    this.peopleArr = JSON.parse(JSON.stringify(newVal))
                },
                immediate: true
            }
        },
        methods: {
            addScaleFun() {
                if (this.$permissionIntercept(this.$route.name)) return
                const {peopleArr} = this
                let obj = {
                    tableName: '',
                    serialName: '',
                    minNum: '',
                    maxNum: ''
                }
                if (this.peopleArr.length > 0) {
                    let lastObj = this.peopleArr[peopleArr.length - 1]
                    obj.minNum = Number(lastObj.maxNum) ? Number(lastObj.maxNum) + 1 : ''
                }
                this.peopleArr.push(obj)
            },
            deleteScaleFun(index) {
                if (this.$permissionIntercept(this.$route.name)) return
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: this.$t('confirm.deleteNumberRange'),
                    confirmCallback: ({hideModal}) => {
                        this.peopleArr = this.peopleArr.filter((item, i) => index !== i)
                        hideModal()
                    }
                })
            },
            checkFrom() {
                return new Promise((resolve, reject) => {
                    let error = {
                        check: true,
                        msg: ''
                    }
                    error.check = this.peopleArr.every((item) => {
                        if (item.minNum === null || item.minNum === '') {
                            error.msg = this.langReplace(this.$t('peopleRangeErrorText1'), item.tableName)
                            return false
                        }
                        if (item.maxNum < 0 || item.minNum < 0) {
                            error.msg = this.langReplace(this.$t('peopleRangeErrorText2'), item.tableName)
                            return false
                        }
                        if (item.maxNum < item.minNum && item.maxNum) {
                            error.msg = this.langReplace(this.$t('peopleRangeErrorText3'), item.tableName)
                            return false
                        }
                        return true
                    })
                    if (error.check) {
                        resolve(error)
                    } else {
                        reject(error)
                        this.$message.error(error.msg)
                    }
                })
            },
            saveBtn() {
                if (this.$permissionIntercept(this.$route.name)) return
                let params = {
                    merchantId: this.userInfo.merchantId,
                    partyTypeList: [
                        ...this.peopleArr
                    ]
                }
                this.checkFrom().then(res => {
                    wait_setting_party(params).then(() => {
                        this.$message.success()
                    })
                }).catch(error => {
                    console.log('人数范围校验失败', error)
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
