<template>
  <Modal
    v-model="visible"
    noCloseOnBackdrop
    title="餐品排序"
    size="md"
    @confirm="$emit('confirm', sortList)"
    @cancel="visible = false"
  >
    <b-row>
      <b-col lg="10" md="10" sm="12" class="mx-auto">
        <div class="mt-40 mb-20">
          <span class="font-weight-bolder">分组名称</span>
          <span class="ml-8">进行餐品排序</span>
        </div>
        <b-table
          ref="dragTable"
          class="position-relative mb-40"
          :items="sortList"
          responsive="lg"
          :fields="columns"
          show-empty
          primary-key="id"
          hover
          :empty-text="$t('tableNoData')"
        >
          <template #cell(sort)="{item}">
            <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
          </template>
        </b-table>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import draggable from 'vuedraggable'
  import Sortable from "sortablejs";
  export default {
    components: {
      draggable
    },
    props: {
      columns: {
        type: Array,
        default: () => []
      },
      tableData: {
        type: Array,
        default: () => []
      }
    },
    data() {
      return {
        visible: false,
        sortColumns: [],
        sortList: [],
      }
    },
    watch: {
      columns: {
        handler(newVal) {
          this.sortColumns = [{key: 'sort', label: ''}, ...newVal]
        },
        immediate: true
      },
      visible(newVal) {
        if(newVal){
          this.initSort()
        }
      },
      tableData: {
        handler(newVal) {
          this.sortList = JSON.parse(JSON.stringify(newVal)).map((item, index) => {
            item.sort = index
            return item
          })
        },
        immediate: true
      }
    },
    methods: {
      initSort() {
        this.$nextTick(() => {
          const el = this.$refs['dragTable'].$el.querySelectorAll(".table > tbody")[0];
          this.sortable = Sortable.create(el, {
            ghostClass: "sortable-ghost", // Class name for the drop placeholder,
            onEnd: ({ newIndex, oldIndex }) => {
              let newList = [...this.sortList]
              this.sortList = []
              let temp = newList[oldIndex]
              newList.splice(oldIndex, 1)
              newList.splice(newIndex, 0, temp)
              this.$nextTick(() => {
                this.sortList = [...newList]
              })
            },
          });
        });
      },
    }
  }

</script>

<style>

</style>
