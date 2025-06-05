<template>
    <div>
        <div class="flex-row align-items-center justify-content-between">
            <Title :title="`${$t('mealSaleReport.unsale')}(${total})`" />
        </div>
        <div>
            <b-table bordered borderless responsive striped hover :items="tableData" :fields="tableColumns" show-empty no-local-sorting>
                <template v-slot:cell(index)="data">
                    {{ data.index + 1 + pagination.pageSize * (pagination.pageNum - 1) }}
                </template>
                <template v-slot:cell(minPrice)="{ item }">
                    {{ dealPrice(item.minPrice) }}
                    <span v-show="item.strategyType == 2">+</span>
                </template>
                <template v-slot:empty>
                    <div class="empty-table">
                        <img src="@/assets/image/report/nodata.svg" alt="" />
                        {{ $t('noMoreData') }}
                    </div>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="total" :pageSize="pagination.pageSize" @pagination="paginationFun" />
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { timeCount } from '@/utils/time';
import { get_meal_unsale_list } from '@/api/modules/report';
import Title from '@/views/report/sale/sale-report/components/common/Title.vue';
import { dealPrice } from '@/utils/calculate.js';
export default {
    components: {
        Title
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    props: {
        searchParams: Object
    },
    data() {
        return {
            tableData: [],
            tableColumns: [
                {
                    key: 'index',
                    label: '#',
                    thStyle: {
                        width: '40px'
                    }
                },
                {
                    key: 'mealName',
                    label: this.$t('mealSaleReport.mealName')
                },
                {
                    key: 'menuName',
                    label: this.$t('class')
                },
                {
                    key: 'topMenuName',
                    label: this.$t('menu')
                },
                {
                    key: 'minPrice',
                    label: this.$t('cost')
                }
            ],
            pagination: {
                pageNum: 1,
                pageSize: 25
            },
            total: 0
        };
    },
    methods: {
        dealPrice,
        getSaleClass(val) {
            if (!val) {
                this.pagination.pageNum = 1;
            }
            const params = this.searchParams
                ? this.searchParams
                : {
                      merchantId: this.merchantDetail.merchantId,
                      startTime: Date.convertToTimeStringInTimezone({ timeString: timeCount(0, 1)[0], format: 'YYYY-MM-DD hh:mm:ss A' }),
                      endTime: Date.convertToTimeStringInTimezone({ timeString: timeCount(0, 1)[1], format: 'YYYY-MM-DD hh:mm:ss A' }),
                      orderType: '',
                      orderChannel: '',
                      operatorId: ''
                  };
            get_meal_unsale_list({ ...params, ...this.pagination }).then((data) => {
                this.tableData = data.list;
                this.total = data.total;
            });
        },
        paginationFun(val) {
            this.pagination = val;
            this.getSaleClass(val);
        }
    }
};
</script>

<style scoped lang="scss"></style>
