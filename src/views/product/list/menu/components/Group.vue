<template>
  <div class="default-card p-40 mt-12" id="menuGroup">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">菜单分组</div>
    <b-row>
      <b-col lg="6" md="12" sm="12">
        <b-table
          v-show="sortList.length"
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
          <template #cell(groupName)="{item}">
            <b-form-input v-model="item.groupName" placeholder="分组名称"/>
          </template>
          <template #cell(actions)="{item, index}">
            <b-button variant="flat-primary" class="p-0 mr-20" @click="toEditPage">查看</b-button>
            <b-button variant="flat-primary" class="p-0" @click="deleteGroup(index)">删除</b-button>
          </template>
        </b-table>
      </b-col>
    </b-row>
    <b-button
      variant="outline-primary"
      @click="addNewGroup">
      {{sortList.length ? '添加新分组' : '添加分组'}}
    </b-button>
    <b-button
      v-if="sortList.length"
      class="ml-20"
      variant="outline-primary"
      @click="$refs.SelectedGroupModal.visible = true">
      复制已有分组
    </b-button>
    <!--复制已有分组弹窗-->
    <CopyGroupModal ref="SelectedGroupModal"></CopyGroupModal>
  </div>
</template>

<script>
  import {sortTable} from '@/mixins/sortTable'
  import CopyGroupModal from '../../../components/CopyGroupModal'
  export default {
    components: {
      CopyGroupModal
    },
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'groupName', label: '分组名称'},
        {key: 'actions', label: '操作'},
      ]
      return {
        sortList: [
          {id: 1, groupName: '1111'},
          {id: 2, groupName: '222'},
          {id: 3, groupName: '33333'},
        ],
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      addNewGroup() {
        this.sortList.push({
          id: this.sortList.length + 1,
          groupName: ''
        })
      },
      deleteGroup(index) {
        this.sortList.splice(index, 1)
      },
      toEditPage() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          title: '确认要离开该界面？',
          content: '如果要离开该界面，将不会保存您的以上修改。',
          confirmCallback: () => {

          }
        })
      }
    }
  }

</script>

<style>

</style>
