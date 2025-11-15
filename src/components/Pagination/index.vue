<template>
    <div class="table-paganations mx-2 mx-md-1 mx-sm-0 mt-2 pb-12 d-sm-flex align-items-sm-center justify-content-sm-end px-lg-2 pr-md-0 pr-sm-0">
        <!--总共{{totalRows}}个项目总共{{totalRows}}个项目-->
        <div class="mr-2 flex-fill mr-md-1 font-small-3 demonstration color999 text-xs-center text-ellipsis mt-xs-12">{{ totalRowsText }}</div>
        <div class="d-flex justify-content-xs-center mt-xs-12">
            <b-pagination v-model="pagination.pageNum" :total-rows="totalRows" :per-page="pagination.pageSize" :pager-count="5" first-number last-number pills class="mb-0 mt-sm-0 mr-16">
                <!-- prev-class="prev-item"
        next-class="next-item"-->
                <!-- <template #prev-text>
           <feather-icon icon="ChevronLeftIcon" size="18" />
         </template>
         <template #next-text>
           <feather-icon icon="ChevronRightIcon" size="18" style="bbor"/>
         </template>-->
            </b-pagination>
        </div>
        <div class="d-flex justify-content-xs-center mt-xs-12">
            <v-select v-model="curPageSize" :style="selectStyle" :options="options" :clearable="false" style="height: 38px" class="per-page-selector d-inline-block mx-50 mx-md-0 mx-sm-0" />
        </div>
    </div>
</template>

<script>
import vSelect from 'vue-select';
export default {
    props: {
        tableData: {
            type: Array,
            default: () => {}
        },
        totalRows: {
            type: [String, Number],
            default: 0
        },
        // 默认每页显示条目个数
        pageSize: {
            type: [String, Number],
            default: 10
        },
        pageNum: {
            type: [String, Number],
            default: 1
        }
    },
    components: {
        vSelect
    },
    data() {
        return {
            pagination: {
                pageNum: Number(this.pageNum) || 1,
                pageSize: Number(this.pageSize) || 10
            },
            suppressEmit: false,
            //10条/页
            curPageSize: this.$t('10pieces'),
            pageOptions: [
                //10条/页
                { text: this.$t('10pieces'), value: 10 },
                //25条/页
                { text: this.$t('25pieces'), value: 25 },
                //50条/页
                { text: this.$t('50pieces'), value: 50 },
                //100条/页
                { text: this.$t('100pieces'), value: 100 }
            ],
            selectStyle: 'width: 156px'
        };
    },
    computed: {
        totalRowsText() {
            return this.langReplace(this.$t('totalRowsText'), String(this.totalRows));
        },
        options() {
            return this.pageOptions.map((item) => {
                return item.text;
            });
        }
    },
    watch: {
        pagination: {
            handler(newVal) {
                if (this.suppressEmit) {
                    return;
                }
                if (newVal.pageNum) {
                    this.$emit('pagination', this.pagination);
                }
            },
            deep: true
        },
        curPageSize(newVal) {
            let obj = this.pageOptions.find((item) => item.text === newVal);
            if (obj) {
                this.pagination = {
                    pageNum: 1,
                    pageSize: obj.value
                };
            }
        },
        pageNum(newVal) {
            const num = Number(newVal) || 1;
            if (num !== this.pagination.pageNum) {
                this.suppressEmit = true;
                this.pagination.pageNum = num;
                this.$nextTick(() => {
                    this.suppressEmit = false;
                });
            }
        },
        pageSize(newVal) {
            const size = Number(newVal) || 10;
            if (size !== this.pagination.pageSize) {
                this.suppressEmit = true;
                this.pagination.pageSize = size;
                const foundItem = this.pageOptions.find((item) => item.value === size);
                if (foundItem) {
                    this.curPageSize = foundItem.text;
                }
                this.$nextTick(() => {
                    this.suppressEmit = false;
                });
            }
        }
    },
    created() {
        // 如果传入的每页个数与默认值不一致就将默认值替换为传入的值
        if (this.pagination.pageSize !== Number(this.pageSize)) {
            // 找到与传入值相同的选项
            const foundItem = this.pageOptions.find((item) => item.value === Number(this.pageSize));

            // 赋值替换
            if (foundItem) {
                this.curPageSize = foundItem.text;
                this.pagination.pageSize = foundItem.value;
            }
        } else {
            const foundItem = this.pageOptions.find((item) => item.value === this.pagination.pageSize);
            if (foundItem) {
                this.curPageSize = foundItem.text;
            }
        }
    },
    mounted() {
        let curLocale = localStorage.getItem('posbee_lang');
        if (curLocale === 'zh-hans') {
            this.selectStyle = 'width: 130px';
        } else {
            this.selectStyle = 'width: 156px';
        }
    },
    methods: {}
};
</script>

<style lang="scss" scoped>
@import '~@core/scss/base/pages/app-email.scss';
.demonstration {
    font-size: 1rem;
}
@media screen and (max-width: 576px) {
    .table-paganations {
        padding: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 0 !important;
        flex-wrap: wrap;
        flex-direction: column;
        gap: 10px;
        .demonstration {
            font-size: 13px;
        }
        ::v-deep .el-pagination__sizes {
            display: flex !important;
            margin-top: 10px;
            justify-content: center;
        }
    }
}
</style>
