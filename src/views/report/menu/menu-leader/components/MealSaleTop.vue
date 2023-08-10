<template>
    <div>
        <div class="pb-16 flex-row align-items-center justify-content-between">
            <div class="table-title">
                <span>{{ this.$t('mealSaleTop') }}</span>
            </div>
            <el-button @click="goRouter">{{this.$t('seeMore')}}</el-button>
        </div>
        <b-table bordered borderless fixed striped hover :items="tableData" :fields="tableColumns" show-empty>
            <template v-slot:cell(index)="data">
                {{ data.index + 1 }}
            </template>
            <template v-slot:head(unitPrice)="data">
                <TextPopoverTips :label="data.label" value="cost" text-tips="costTips" />
            </template>
            <template v-slot:head(saleNum)="data">
                <TextPopoverTips :label="data.label" value="mealOrderQuantity" text-tips="mealOrderQuantityTips" />
            </template>
            <template v-slot:head(totalAmount)="data">
                <TextPopoverTips :label="data.label" value="mealSaleAmount" text-tips="mealSaleAmountTips" />
            </template>
            <template v-slot:cell(name)="{ item }">
                <div class="flex-row align-items-center">
                    {{item.name}}
                    <b-img v-if="item.isDel!==1" :id="`meal-${item.mealId}`" src="@/assets/image/report/menu-meal.svg" />
                    <b-popover :target="`meal-${item.mealId}`" triggers="click" placement="top">
                        <div>
                            {{langReplace($t('mealGroupTips'), [item.menuPathName.length])}}
                            <div
                                v-for="(item2,index) in item.menuPathName"
                                :key="index"
                            >
                                {{item2}}
                                <br />
                            </div>
                        </div>
                    </b-popover>
                    <span v-if="item.isDel===1" class="color999">({{deleteText}})</span>
                </div>
            </template>
            <template #cell(totalAmount)="{ item }">
                ${{Number(item.totalAmount/100).toFixed(2)}}
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0" @click="openDetail(item)">{{ $t('detail') }}</b-button>
            </template>
            <template v-slot:empty>
                <div class="empty-table">{{$t('noMoreData')}}</div>
            </template>
        </b-table>
    </div>
</template>

<script>
import {
    report_sale_meal,
} from '@/api/modules/report'
import { mapState } from 'vuex'
import TextPopoverTips from '@/views/report/components/TextPopoverTips.vue'
import { langReplace } from '../../../../../utils/tools'

export default {
    components: { TextPopoverTips },
    props: {
        startTime: Number,
        endTime: Number,
        orderType: String,
    },
    data() {
        return {
            tableData: [],
            deleteText: this.$t('deleted'),
            tableColumns : [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'name',
                    label: this.$t('mealName')
                },
                {
                    key: 'unitPrice',
                    label: this.$t('cost')
                },
                {
                    key: 'saleNum',
                    label: this.$t('saleQuantity'),
                    sortable: true
                },
                {
                    key: 'totalAmount',
                    label: this.$t('saleAmount'),
                    sortable: true
                },
                {
                    key: 'actions',
                    label: this.$t('actions'),
                }
            ]
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        langReplace,
        getSaleMeal(){
            const data={
                startTime: this.startTime,
                endTime: this.endTime,
                orderType: this.orderType,
                merchantId: this.merchantDetail.merchantId,
            }
            report_sale_meal(data).then((res)=>{
                this.tableData=res
            })
        },
        openDetail(item){
            this.$store.commit('report/SET_MEAL_DETAIL', {
                visible: true,
                mealId: item.mealId,
                orderType: this.orderType,
                startTime: this.startTime,
                endTime: this.endTime
            })
        },
        goRouter(){
            this.$router.push({
                name:'meal-analysis'
            })
        }
    },
    created() {
        this.getSaleMeal()
    }
}
</script>

<style scoped lang="scss">
.table-title {
    font-size: 20px;
    font-style: normal;
    font-weight: 700;
    line-height: normal;
}
</style>
