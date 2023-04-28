<template>
  <!--口味加料库-->
  <div class="default-card p-40 mt-12" id="mealCharging">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">口味加料库</div>
    <b-row>
      <b-col lg="6" md="12" sm="12">
        <b-table
          ref="dragTable"
          class="border-e6e6e6 w-100"
          :items="sortList"
          responsive="lg"
          :fields="tableColumns"
          show-empty
          primary-key="id"
          no-sort-reset
          hover
          :empty-text="$t('tableNoData')"
        >
          <template #cell(sort)="{item}">
            <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
          </template>
          <template #cell(actions)="{item}">
            <b-button variant="flat-primary" class="p-0" @click="deleteFun">删除</b-button>
          </template>
        </b-table>
      </b-col>
    </b-row>
    <b-button
      class="px-40"
      variant="outline-primary"
      @click="$refs.AddChargingModal.visible = true">
      添加口味加料库
    </b-button>
    <AddChargingModal ref="AddChargingModal"></AddChargingModal>
  </div>
</template>

<script>
  import AddChargingModal from "./AddChargingModal"
  import {sortTable} from '@/mixins/sortTable'
  export default {
    components: {
      AddChargingModal
    },
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'name', label: '口味加料库名称'},
        {key: 'option', label: '口味加料库选项'},
        {key: 'actions', label: '操作'},
      ]
      return {
        sortList: [
          {id: 1, name: '1111', option: 'sfdsfsf'},
          {id: 2, name: '222', option: 'sfdsfsf'},
          {id: 3, name: '33333', option: 'sfdsfsf'},
        ],
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      deleteFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确认删除吗？',
          confirmCallback: () => {

          }
        })
      }
    }
  }

</script>

<style>

</style>
