<template>
    <div class="default-card mt-12 py-40" id="mealPriceTax">
        <div class="color333 font-weight-bolder font-medium-4 mb-24 px-40">{{ $t('priceAndTax') }}</div>
        <b-form-group class="px-40">
            <b-form-radio-group
                v-model="priceStrategyType"
                :options="options"
                class="demo-inline-spacing"
                name="radio-inline"
            />
        </b-form-group>
        <!--单规格-->
        <b-row v-if="priceStrategyType === 1" class="px-40 mx-0">
            <b-col lg="2" md="6" sm="12">
                <validation-provider
                    #default="{ errors }"
                    :name="$t('cost')"
                    rules="required"
                >
                    <b-input-group
                        prepend="$"
                        append=""
                        class="input-group-merge"
                    >
                        <b-form-input type="number" @keydown="(event) => keyDownFun(event, basePrice)" v-model="basePrice"/>
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-col>
        </b-row>
        <!--多规格-->
        <b-row v-if="priceStrategyType === 2" class="px-40 mx-0">
            <b-col lg="6" md="6" sm="12">
                <b-table
                    class="w-100 mt-20 mb-0 border-e6e6e6"
                    :items="mealSpecificationList"
                    responsive="lg"
                    :fields="priceColumns"
                    show-empty
                    primary-key="id"
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(name)="{item, index}">
                        <b-form-input maxlength="50" v-model="item.name" :placeholder="$t('sizePlaceholder')"/>
                    </template>
                    <template #cell(price)="{item, index}">
                        <b-input-group
                            prepend="$"
                            append=""
                            class="input-group-merge"
                        >
                            <b-form-input
                                type="number"
                                @keydown="(event) => keyDownFun(event,item.price)"
                                v-model="item.price"
                                :placeholder="$t('enterPrice')"/>
                        </b-input-group>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <b-button
                            variant="flat-primary"
                            class="p-0 ws-noWrp"
                            @click="deleteSpecFun(item, index)"
                        >{{$t('delete')}}
                        </b-button>
                    </template>
                </b-table>
                <div class="w-100 h-76 d-flex align-items-center justify-content-start">
                    <b-button
                        style="min-width: 200px;"
                        variant="outline-primary"
                        @click="addSpecFun"
                    >{{ $t('addSize') }}
                    </b-button>
                </div>
            </b-col>
        </b-row>
        <!--指定时间价格-->
        <b-row v-if="priceStrategyType === 3" class="mt-32 px-40 mx-0">
            <b-col lg="3" md="12" sm="12" class="d-flex align-items-center">
                <div class="mr-20 ws-noWrp">{{ $t('basePrice') }}</div>
                <validation-provider
                    #default="{ errors }"
                    :name="$t('cost')"
                    rules="required"
                >
                    <b-input-group
                        prepend="$"
                        append=""
                        class="input-group-merge"
                    >
                        <b-form-input
                            type="number"
                            @keydown="(event) => keyDownFun(event, basePrice)"
                            v-model="basePrice"
                            placeholder=""/>
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-col>
        </b-row>
        <b-row v-if="priceStrategyType === 3" class="mt-32 px-40 mx-0">
            <b-col lg="6" md="12" sm="12">
                <div class="d-flex align-items-center">
                    <div>{{ $t('timeAvaliable')}}</div>
                    <b-button
                        v-show="!timeTable.length"
                        style="min-width: 200px;"
                        class="ml-20"
                        variant="outline-primary"
                        @click="$refs.AddTimeModal.visible = true"
                    >{{ $t('addTime') }}
                    </b-button>
                </div>
                <TimeTable
                    v-show="timeTable.length"
                    :tableData="timeTable"
                    @edit="editTimeFun"
                    @delete="deleteTimeFun"
                ></TimeTable>
            </b-col>
        </b-row>
        <div class="line mt-40"></div>
        <b-row class="mt-40 px-40 mx-0 mb-20">
            <b-col lg="8" md="8" sm="12" class="p-0">
                <span class="font-weight-bolder font-medium-2">{{ $t('inheritPraentTAX') }}</span>
            </b-col>
            <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
                <b-button variant="outline-primary" @click="manageTaxFun">{{ $t('taxManager') }}</b-button>
            </b-col>
        </b-row>
        <div class="px-40">
            <b-form-radio
                v-for="item in inheritOptions"
                class="mb-20"
                v-model="taxExtendEnable"
                name="inherit-radios"
                :value="item.value"
                :key="item.value"
            >
                <div class="d-flex">
                    <span>{{item.text}}</span>
                    <div
                        v-show="item.value === 1 && initData.id && initData.extendList.length"
                        id="tax-father-tip" class="popover-icon ml-8"
                    >
                    </div>
                </div>
            </b-form-radio>
        </div>
        <template v-if="taxExtendEnable === 0">
            <div class="d-flex flex-wrap bgFAFAFF pt-24 pb-8 pl-20 ml-40 tax-extend">
                <b-form-checkbox
                    class="mr-28 mb-16"
                    v-for="(item, index) in taxListMap"
                    v-model="taxIds"
                    :value="item.taxId"
                    :key="index"
                    @change="taxChangeFun"
                >
                    <span>{{item.taxName}} </span>
                    <!--统一税-->
                    <span v-if="!item.isTaxExempt && item.type === 1">({{item.taxRate}}%)</span>
                    <!--按就餐方式区分-->
                    <span v-if="!item.isTaxExempt && item.type === 2">
                        ( {{ $t('dine') }}：{{item.dineInRate}}%， {{ $t('pickupAndCar') }}：{{item.pickupRate}}%，{{ $t('delivery') }}：{{item.deliveryRate}}%)
                    </span>
                </b-form-checkbox>
            </div>
        </template>
        <b-popover
            v-if="initData.extendList && initData.extendList.length"
            target="tax-father-tip"
            triggers="hover"
            placement="top"
        >
            <div>
                <!-- 该餐品关联了{{initData.extendList.length}}个分组及对应的配置： -->
                <div>{{ langReplace($t('mealLinkWith'), [initData.extendList.length]) }}</div>
                <div v-for="(item, index) in initData.extendList" :key="index" class="mt-12">
                   <span>{{item.path.join('/')}}</span> <span v-if="item.taxNames">（{{item.taxNames}}）</span>
                </div>
            </div>
        </b-popover>
        <AddTimeModal
            ref="AddTimeModal"
            :availableType.sync="availableType"
            :modalTitle="modalTitle"
            :timeTable.sync="timeTable"
        ></AddTimeModal>
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkSuccessFun"></PswAuthModal>
    </div>
</template>

<script>
    import {mapState} from 'vuex'
    import AddTimeModal from '../../../components/AddTimeModal'
    import TimeTable from '../../../components/TimeTable'
    import {paymant_setting_tax} from '@/api/modules/product'
    import {positiveIntegerFractionalPart} from '@/utils/validators'
import { langReplace } from '@/utils/tools'

    export default {
        components: {
            AddTimeModal,
            TimeTable
        },
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.options = [
                {text: this.$t('singlePrice'), value: 1},
                {text: this.$t('variantsPrice'), value: 2},
                {text: this.$t('timePrice'), value: 3}
            ]
            this.priceColumns = [
                //选项标题
                {key: 'name', label: this.$t('sizeOptions')},
                {key: 'price', label: this.$t('cost')},
                //操作
                {key: 'actions', label: this.$t('actions')},
            ]
            this.inheritOptions = [
                {text: this.$t('yes'), value: 1},
                {text: this.$t('configuration'), value: 0},
            ]
            return {
                //价格策略类型 1:单规格价格 2:多规格价格 3:指定时间价格
                priceStrategyType: 1,
                //基础价格
                basePrice: '',
                mealSpecificationList: [
                    {name: 'Small', price: ''},
                    {name: 'Medium', price: ''},
                    {name: 'Large', price: ''},
                ],
                timeTable: [],
                //继承父级税收设置
                taxExtendEnable: 1,
                //税收独立配置
                taxIds: [],
                //按周还是按天
                availableType: 1,
                modalTitle: this.$t('addTime'),
                //独立设置税收选项
                taxListMap: [],
                //删除的多规格数组
                deleteSpecification: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('mealList', ['actionPopup']),
            //提交的表单信息
            priceTaxForm() {
                const {
                    priceStrategyType,
                    taxExtendEnable,
                    mealSpecificationList,
                    taxIds,
                    basePrice,
                    availableType
                } = this
                //处理价格*100，价格为分
                let list = this.timeTable.map(item => {
                    return {
                        ...item,
                        price: item.price ? parseInt(Number(item.price) * 100) : undefined
                    }
                })
                let priceStrategyJson = JSON.stringify({
                    availableType,
                    list
                })
                let specificationList = []
                //多规格
                if(priceStrategyType === 2) {
                    specificationList = mealSpecificationList.map(item => {
                        return {
                            ...item,
                            price: item.price ? Number(item.price) * 100 : undefined
                        }
                    })
                }
                return {
                    form: {
                        basePrice: priceStrategyType !== 2 ? Number(basePrice) * 100 : '',
                        priceStrategyType,
                        taxExtendEnable,
                        //指定时间
                        priceStrategyJson: priceStrategyType === 3 ? priceStrategyJson : '',
                    },
                    assMealDTO: {
                        taxIds: taxExtendEnable === 1 ? [] : taxIds,
                        //多规格
                        mealSpecificationList: [...this.deleteSpecification, ...specificationList],
                    }
                }
            },
            //免税的id
            isTaxExemptId() {
                let obj = this.taxListMap.find(item => item.isTaxExempt === 1)
                return obj ? obj.taxId : null
            }
        },
        watch: {
            initData(newVal) {
                this.basePrice = Number(newVal.basePrice) / 100
                this.priceStrategyType = newVal.priceStrategyType
                this.mealSpecificationList = (newVal.mealSpecificationList || []).map(item => {
                    item.price = Number(item.price) / 100
                    return item
                })
                this.taxExtendEnable = newVal.taxExtendEnable

                if(newVal.taxList?.length) {
                    let list = newVal.taxList?.filter(item => item.isChange)
                    this.taxIds = list?.map(item => {
                        return item.taxId
                    })
                }
                if (newVal.priceStrategyJson) {
                    let obj = JSON.parse(newVal.priceStrategyJson)
                    this.availableType = obj.availableType

                    if(obj.list?.length) {
                        //价格统一除以100
                        this.timeTable = obj.list.map(item => {
                            item.price = Number(item.price) / 100
                            //国际化
                            item.title = this.$t(item.i18Title)
                            return item
                        })
                    }
                }
            },
            'actionPopup.visible'(newVal) {
                if (!newVal) {
                    return
                }
                paymant_setting_tax({
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.taxListMap = res.taxListMap[res.taxType] || []
                })
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
            },
            taxChangeFun(val) {
                if (val[val.length - 1] === this.isTaxExemptId) {
                    this.taxIds = [this.isTaxExemptId]
                } else {
                    this.taxIds = val.filter(item => item !== this.isTaxExemptId)
                }
            },
            addSpecFun() {
                this.mealSpecificationList.push({
                    isDelete: 0,
                    merchantId: this.merchantDetail.merchantId,
                    name: '',
                    price: '',
                    // id: '',
                    // mealId: ''
                })
            },
            deleteSpecFun(val, index) {
                const {deleteSpecification} = this
                //判断删除数组中是否已经有了该对象
                if(val.id){
                    if(!deleteSpecification.some(item => item.id === val.id)) {
                        this.deleteSpecification.push({
                            ...val,
                            isDelete: 1
                        })
                    }
                }
                this.mealSpecificationList.splice(index, 1)
            },
            editTimeFun() {
                this.modalTitle = this.$t('editTime')
                this.$refs.AddTimeModal.visible = true
            },
            deleteTimeFun() {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `${this.$t('delSpecificTimeSure')}`,
                    confirmCallback: ({hideModal}) => {
                        this.timeTable = []
                        hideModal()
                    }
                })
            },
            manageTaxFun() {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `<div class="font-weight-bolder">${this.$t('leavePage')}</div><div class="mt-20">${this.$t('leaveNOSave')}</div>`,
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$refs.PswAuthModal.visible = true
                    }
                })
            },
            checkSuccessFun(val) {
                if(val) {
                    this.$router.push({
                        name: 'pay-set',
                        params: {
                            tabIndex: 1
                        }
                    })
                }
            },
            keyDownFun(event, val) {
                positiveIntegerFractionalPart(event, val)
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-76 {
        height: 76px;
    }

    .h-40 {
        height: 40px;
    }

    ::v-deep .custom-radio {
        margin-top: 20px;
    }
    .tax-extend{
        width: fit-content;
    }
</style>
