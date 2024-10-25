<template>
    <div class="mx-2 mx-md-1 mx-sm-0 mt-2 pb-12 d-sm-flex align-items-sm-center justify-content-sm-end px-lg-2 pr-md-0 pr-sm-0">
        <!--总共{{totalRows}}个项目总共{{totalRows}}个项目-->
        <div class="mr-2 flex-fill mr-md-1 font-small-3 font-small-4 color999 text-xs-center text-ellipsis">{{ totalRowsText }}</div>
        <div class="d-flex justify-content-xs-center mt-xs-12">
            <b-pagination v-model="pagination.pageNum" :total-rows="totalRows" :per-page="pagination.pageSize" first-number last-number pills class="mb-0 mt-sm-0 mr-16">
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
        initPageSize: {
            type: Number,
            default: 25
        },
        pageNum: {
            type: Number,
            default: 1
        }
    },
    components: {
        vSelect
    },
    data() {
        return {
            pagination: {
                pageNum: 1,
                pageSize: 25
            },
            //10条/页
            curPageSize: this.$t('25pieces'),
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
            handler(newVal, oldVal) {
                if (newVal.pageNum) {
                    this.$emit('pagination', this.pagination);
                }
            },
            deep: true
        },
        initPageSize: {
            handler(newVal) {
                let name = this.pageOptions.find((item) => item.value == newVal);
                this.curPageSize = name.text;
            },
            immediate: true
        },
        pageNum: {
            handler(newVal) {
                this.pagination.pageNum = newVal;
            }
        },
        curPageSize(newVal) {
            let obj = this.pageOptions.find((item) => item.text === newVal);
            if (obj) {
                this.pagination.pageSize = obj.value;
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
</style>
