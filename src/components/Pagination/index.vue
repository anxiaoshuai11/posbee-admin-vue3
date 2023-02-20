<template>
  <div class="mx-2 mt-2">
    <b-row>
      <b-col
        v-if="showEntries"
        cols="12"
        sm="6"
        class="d-flex align-items-center justify-content-center justify-content-sm-start"
      >
        <span class="text-muted">
          Showing {{ dataMeta.from }} to {{ dataMeta.to }} of {{ dataMeta.of }} entries
        </span>
      </b-col>
      <!-- Pagination -->
      <b-col
        cols="12"
        :sm="showEntries ? 6 : 12"
        class="d-flex align-items-center justify-content-center justify-content-sm-end"
      >
        <!--总共{{totalRows}}个项目总共{{totalRows}}个项目-->
        <div class="mr-2 font-small-3 font-small-4 color999">{{totalRowsText}}</div>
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
          style="width: 120px"
          :options="options"
          :clearable="false"
          class="per-page-selector d-inline-block mx-50"
        />
      </b-col>
    </b-row>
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
      showEntries: {
        type: Boolean,
        default: false
      }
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
        curPageSize: '10条/页',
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
      dataMeta() {
        const localItemsCount = this.tableData.length
        return {
          from:
            this.pagination.pageSize *
            (this.pagination.pageNum - 1) +
            (localItemsCount ? 1 : 0),
          to:
            this.pagination.pageSize *
            (this.pagination.pageNum - 1) +
            localItemsCount,
          of: this.totalRows,
        }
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
