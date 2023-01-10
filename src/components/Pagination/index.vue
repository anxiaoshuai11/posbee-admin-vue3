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
        <div class="mr-2 font-small-3 font-small-4">总共{{totalRows}}个项目</div>
        <b-pagination
          v-model="pagination.pageNum"
          :total-rows="totalRows"
          :per-page="pagination.pageSize"
          first-number
          last-number
          class="mb-0 mt-1 mt-sm-0"
          prev-class="prev-item"
          next-class="next-item"
        >
          <template #prev-text>
            <feather-icon icon="ChevronLeftIcon" size="18" />
          </template>
          <template #next-text>
            <feather-icon icon="ChevronRightIcon" size="18" />
          </template>
        </b-pagination>
      </b-col>
    </b-row>
  </div>
</template>

<script>
  export default {
    props: {
      tableData: {
        type: Array,
        default: () => {}
      },
      totalRows: {
        type: [String, Number],
        default: () => {}
      },
      showEntries: {
        type: Boolean,
        default: false
      }
    },
    data() {
      return {
        pagination: {
          pageNum: 1,
          pageSize: 5
        },
      }
    },
    computed: {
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
      }
    },
    watch: {
      pagination: {
        handler(newVal, oldVal) {
          if (newVal.pageNum) {
            this.$emit('pagination',this.pagination)
          }
        },
        deep: true
      }
    },
    methods: {}
  }

</script>

<style>

</style>
