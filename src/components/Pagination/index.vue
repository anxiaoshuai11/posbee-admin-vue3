<template>
  <div class="mx-2 mt-2">
    <b-row >
      <b-col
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
        sm="6"
        class="d-flex align-items-center justify-content-center justify-content-sm-end"
      >
        <b-pagination
          v-model="pagination.pageNum"
          :total-rows="total"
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
  import {
    BPagination,
    BRow,
    BCol
  } from 'bootstrap-vue'
  export default {
    components: {
      BRow,
      BCol,
      BPagination
    },
    props: {
      tableData: {
        type: Array,
        default: () => {}
      },
      total: {
        type: [String, Number],
        default: () => {}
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
          of: this.total,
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
