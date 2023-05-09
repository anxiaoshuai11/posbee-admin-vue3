<template>
  <div class="default-card p-40 mt-12" id="menuGroup">
    <div class="color333 font-weight-bolder font-medium-4 mb-40">菜单分组</div>
    <b-row>
      <b-col lg="6" md="12" sm="12">
        <b-table
          v-show="childMenuList.length"
          ref="dragTable"
          class="border-e6e6e6 w-100"
          :items="childMenuList"
          responsive="lg"
          :fields="tableColumns"
          show-empty
          primary-key="sort"
          no-sort-reset
          hover
          :empty-text="$t('tableNoData')"
        >
          <template #cell(sort)="{item}">
            <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
          </template>
          <template #cell(name)="{item}">
            <b-form-input v-model="item.name" placeholder="分组名称"/>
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
      {{childMenuList.length ? '添加新分组' : '添加分组'}}
    </b-button>
    <b-button
      v-if="childMenuList.length"
      class="ml-20"
      variant="outline-primary"
      @click="$refs.SelectedGroupModal.visible = true">
      复制已有分组
    </b-button>
    <!--复制已有分组弹窗-->
    <CopyGroupModal ref="SelectedGroupModal" @submit="copyGroupFun"></CopyGroupModal>
  </div>
</template>

<script>
  import {sortTable} from '@/mixins/sortTable'
  import CopyGroupModal from '../../../components/CopyGroupModal'
  export default {
    props: {
      initData: {
        type: Object,
        default: () => {}
      }
    },
    components: {
      CopyGroupModal
    },
    mixins: [sortTable],
    data() {
      this.tableColumns = [
        {key: 'sort', label: ''},
        {key: 'name', label: '分组名称'},
        {key: 'actions', label: '操作'},
      ]
      return {
        childMenuList: [
          // {sort: 1, name: '1111'},
        ],
      }
    },
    watch: {
      initData(newVal) {
        this.childMenuList = newVal.childMenuList.map((item) => {
          delete item.paths
          item.isCopy = false
          item.isDelete = 0
          return item
        })
      }
    },
    mounted() {
      this.initSort(this.$refs.dragTable)
    },
    methods: {
      resetData() {
        Object.assign(this.$data, this.$options.data())
      },
      addNewGroup() {
        this.childMenuList.push({
          sort: this.childMenuList.length,
          name: '',
          isCopy: false,
          isDelete: 0
          //menuId: ''
        })
      },
      deleteGroup(index) {
        this.childMenuList.splice(index, 1)
      },
      toEditPage() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          title: '确认要离开该界面？',
          content: '如果要离开该界面，将不会保存您的以上修改。',
          confirmCallback: () => {

          }
        })
      },
      copyGroupFun(arr) {
        arr.map(obj => {
          let name = ''
          //当前copy的次数
          let copyCount = 0
          //存在同名的数量
          let sameArr = this.childMenuList.filter(item => item.name.includes(obj.childMenuName) && item.hasOwnProperty('copyCount'))
          sameArr = sameArr.map(item => {
            return item.copyCount
          })
          if(sameArr.length) {
            copyCount = Math.max(...sameArr) + 1
            name = `${obj.childMenuName}copy${copyCount}`
          }else {
            name = `${obj.childMenuName}copy`
          }
          this.childMenuList.push({
            sort: this.childMenuList.length + 1,
            name,
            isCopy: true,
            isDelete: 0,
            menuId: obj.childMenuId,
            copyCount
          })
        })
      }
    }
  }

</script>

<style>

</style>
