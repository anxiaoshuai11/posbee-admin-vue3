<template>
    <div class="default-card mt-12 pb-40">
        <div class="color333 font-weight-bolder font-medium-4 p-40">高级配置</div>
        <div class="line"></div>
        <div class="px-40">
            <LineTitle title="销售分类" class="mt-40 mb-20 menuPopupPos" id="menuSales"></LineTitle>
            <v-select
                class="mt-24 w-200"
                v-model="salesClassId"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="name"
                :clearable="false"
                :options="salesclassOptions"
                placeholder="请选择销售分类"
                @input="salesChangeFun"
            />

            <LineTitle title="售卖时间" class="mt-40 mb-20 menuPopupPos" id="menuSalesTime"></LineTitle>
            <div class="d-flex mt-28">
                <b-form-radio
                    v-for="item in timeOptions"
                    v-model="salesTimeType"
                    class="mr-20"
                    name="menu-time"
                    :value="item.value"
                    :key="item.value"
                    @change="saleTimeChange"
                >
                    {{item.text}}
                </b-form-radio>
            </div>
            <b-row class="m-0 p-0" v-if="salesTimeType === 2 && timeTable.length">
                <b-col lg="6" md="10" sm="12" class="p-0">
                    <TimeTable
                        :showPrice="false"
                        v-show="timeTable.length"
                        :tableData="timeTable"
                        @edit="editTimeFun"
                        @delete="deleteTimeFun"
                    ></TimeTable>
                </b-col>
            </b-row>
            <LineTitle title="打印相关" class="mt-40 mb-20 menuPopupPos" id="menuPrint"></LineTitle>
            <div class="font-medium-1 my-32">隐藏口味加料库选项的价格</div>
            <b-form-radio
                class="mt-20"
                v-for="item in hidePrintOptions"
                v-model="materialPriceHideEnable"
                name="menu-print-indep"
                :value="item.value"
                :key="item.value"
            >
                {{item.text}}
            </b-form-radio>
            <div class="font-medium-1 my-32">后厨打印机：选择选项后，从该分组下订单此商品，将从以下的打印机打印出票据</div>
            <b-form-checkbox
                class="mt-20"
                v-for="item in kitchenCheckBox"
                v-model="printerNums"
                :value="item.id"
                @change="kitchenCheckChange"
            >
                {{item.name}}
            </b-form-checkbox>
        </div>
        <AddTimeModal
            ref="AddTimeModal"
            :showPrice="false"
            :availableType.sync="availableType"
            :modalTitle="modalTitle"
            @cancel="timeModalCancelFun"
            :timeTable.sync="timeTable"
        ></AddTimeModal>
        <ActionsModal ref="ActionsModal" @onSuccess="getSalesClass"></ActionsModal>
    </div>
</template>

<script>
    import {salesclass_list} from '@/api/modules/product'
    import {printing_list} from '@/api/modules/print'
    import AddTimeModal from '../../../components/AddTimeModal'
    import ActionsModal from '../../../sales/components/ActionsModal'
    import TimeTable from '../../../components/TimeTable'
    import {mapState} from 'vuex'
    import {formatAMPM} from '@/utils/time'

    export default {
        components: {
            AddTimeModal,
            TimeTable,
            ActionsModal
        },
        props: {
            //初始化数据
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        filters: {
            formatAMPM
        },
        data() {
            this.timeOptions = [
                {text: '全部时间', value: 1},
                {text: '指定时间', value: 2},
            ]
            //打印相关配置
            this.hidePrintOptions = [
                {text: '是的，隐藏起来不展示相关价格', value: 1},
                {text: '不，不隐藏相关价格', value: 0}
            ]
            return {
                salesTimeType: 1,
                //按周还是按天
                availableType: 1,
                timeTable: [],
                salesClassId: null,
                oldSalesClass: null,
                //是否隐藏口味加料库选项的价格
                materialPriceHideEnable: 1,
                printerNums: [],
                kitchenCheckBox: [
                    {text: '无需打印', value: 4}
                ],
                //销售分类
                salesclassOptions: [],
                modalTitle: '添加时间'
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            setForm() {
                const {
                    materialPriceHideEnable,
                    salesTimeType,
                    availableType,
                    printerNums,
                    salesClassId
                } = this

                //处理价格，价格为分
                let list = this.timeTable.map(item => {
                    item.price = parseInt(Number(item.price) * 100)
                    return item
                })

                return {
                    materialPriceHideEnable,
                    salesClassId: salesClassId ? salesClassId.id : '',
                    salesTimeType,
                    //售卖时间json
                    salesTime: JSON.stringify({
                        availableType,
                        list
                    }),
                    // printerExtendEnable: 1,
                    printerNums: printerNums ? JSON.stringify(printerNums) : JSON.stringify([])
                }
            }
        },
        watch: {
            initData(newVal) {
                if (newVal.salesTime) {
                    let obj = JSON.parse(newVal.salesTime)
                    this.availableType = obj.availableType

                    this.timeTable = obj.list
                }
                if (newVal.printerNums) {
                    newVal.printerNums = JSON.parse(newVal.printerNums)
                }
                for (let key in newVal) {
                    if (this.hasOwnProperty(key)) {
                        this[key] = newVal[key]
                    }
                }
                this.getSalesClass()
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.productPrintingList()
                //新建
                if(!this.initData?.name) {
                    this.getSalesClass()
                }
            },
            //获取销售分类
            getSalesClass() {
                const {initData, salesClassId, merchantDetail} = this

                salesclass_list(merchantDetail.merchantId).then(res => {
                    //编辑的时候回填
                    if (salesClassId) {
                        this.salesClassId = res.find(item => item.id === initData.salesClassId)
                    } else {
                        //如果是编辑，则不是默认选择第一个，直接显示空
                        if(!initData.name) {
                            //默认选中第一个
                            this.salesClassId = this.oldSalesClass = res[0]
                        }
                    }
                    res.push({
                        id: '',
                        description: '',
                        name: '+ 新建销售分类'
                    })
                    this.salesclassOptions = res || []
                })
            },
            //获取商家打印方案列表
            productPrintingList() {
                printing_list({
                    dingStyleId: 0,
                    merchantId: this.merchantDetail.merchantId,
                    name: '',
                    //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                    type: 2
                }).then(res => {
                    res.push({
                        dingStyleIds: '',
                        id: 0,
                        name: "无需打印",
                        //1:网口 2:USB 3:蓝牙
                        printerType: 1
                    })
                    this.kitchenCheckBox = res
                })
            },
            deleteTimeFun() {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: '确认要删除该售卖时间？',
                    confirmCallback: ({hideModal}) => {
                        this.salesTimeType = 1
                        this.timeTable = []
                        hideModal()
                    }
                })
            },
            editTimeFun() {
                this.modalTitle = '编辑时间'
                this.$refs.AddTimeModal.visible = true
            },
            kitchenCheckChange(val) {
                if (val[val.length - 1] === 0) {
                    this.printerNums = [0]
                } else {
                    this.printerNums = val.filter(item => item !== 0)
                }
            },
            saleTimeChange(val) {
                if (val !== 2) {
                    return
                }
                //售卖时间为指定时间,时间的数组为空时显示添加时间弹窗
                if (this.timeTable?.length === 0) {
                    this.$refs.AddTimeModal.visible = true
                }
            },
            timeModalCancelFun() {
                if (this.timeTable?.length === 0) {
                    this.salesTimeType = 1
                }
            },
            salesChangeFun(val) {
                if (!val.id) {
                    this.salesClassId = this.oldSalesClass
                    this.$refs.ActionsModal.visible = true
                }
            }
        }
    }

</script>

<style>

</style>
