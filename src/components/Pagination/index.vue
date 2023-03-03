<template>
  <div class="mx-2 mt-2 d-sm-flex  align-items-sm-center justify-content-sm-end pr-lg-2 pr-md-2 pr-sm-2">
    <!--总共{{totalRows}}个项目总共{{totalRows}}个项目-->
    <div class="mr-2 font-small-3 font-small-4 color999 text-xs-center">{{totalRowsText}}</div>
    <b-pagination
      v-model="pagination.pageNum"
      :total-rows="totalRows"
      :per-page="pagination.pageSize"
      first-number
      last-number
      pills
      class="mb-0 mt-1 mt-sm-0 mr-16"
    >
      <!-- prev-class="prev-item"
      next-class="next-item"-->
      <!-- <template #prev-text>
         <feather-icon icon="ChevronLeftIcon" size="18" />
       </template>
       <template #next-text>
         <feather-icon icon="ChevronRightIcon" size="18" style="bbor"/>
       </template>-->
    </b-pagination>
    <v-select
      v-model="curPageSize"
      style="width: 170px"
      :options="options"
      :clearable="false"
      class="per-page-selector d-inline-block mx-50 mt-sm-12"
    />
  </div>
</template>

<script>
  import vSelect from 'vue-select'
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
    },
    components: {
      vSelect
    },
    data() {
      return {
        pagination: {
          pageNum: 1,
          pageSize: 10
        },
        //10条/页
        curPageSize: this.$t('10pieces'),
        pageOptions: [
          //10条/页
          {text: this.$t('10pieces'), value: 10},
          //25条/页
          {text: this.$t('25pieces'), value: 25},
          //50条/页
          {text: this.$t('50pieces'), value: 50},
          //100条/页
          {text: this.$t('100pieces'), value: 100},
        ]
      }
    },
    computed: {
      totalRowsText() {
        return this.langReplace(this.$t('totalRowsText'), String(this.totalRows))
      },
      options() {
        return this.pageOptions.map(item => {
          return item.text
        })
      }
    },
    watch: {
      pagination: {
        handler(newVal, oldVal) {
          if (newVal.pageNum) {
            this.$emit('pagination', this.pagination)
          }
        },
        deep: true
      },
      curPageSize(newVal) {
        let obj = this.pageOptions.find(item => item.text === newVal)
        if(obj) {
          this.pagination.pageSize =  obj.value
        }
      }
    },
    methods: {}
  }

</script>

<style lang="scss" scoped>
  @import '~@core/scss/base/pages/app-email.scss';
</style>
