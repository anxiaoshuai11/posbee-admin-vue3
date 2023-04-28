<template>
  <!--复制分组弹窗-->
  <Modal
    v-model="visible"
    title="复制已有分组"
    no-close-on-backdrop
    size="lg"
    confirm-text="确认"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <b-row class="mt-28 mx-0">
      <b-col lg="12" md="12" sm="12">
        <span class="font-weight-bolder">分组</span>
        <span class="ml-20 color999">* 选择分组后，会复制该分组的基本信息及其他配置，但不包含该子分组及子分组下的信息</span>
      </b-col>
    </b-row>
    <b-row class="mx-0 p-0 my-20">
      <!--可选-->
      <b-col lg="6" md="12" sm="12" >
        <div class="bg-f5f5f5 pt-8">
          <div class="color999 mb-8 px-20">可选</div>
          <b-input-group class="input-group-merge px-20">
            <b-input-group-prepend is-text>
              <feather-icon icon="SearchIcon" style="color: #D9D9D9"/>
            </b-input-group-prepend>
            <b-form-input placeholder="请输入分组名称" />
          </b-input-group>
          <vue-perfect-scrollbar
            :settings="{maxScrollbarLength: 150}"
            class="optionalWrp"
          >
            <div class="bg-f5f5f5 pt-20">
              <div
                class="itemWrp py-24 px-20"
                v-for="(item, index) in optionalTable"
                :key="index"
                style="border: 1px solid #F5F5FA">
                <b-form-checkbox
                  v-model="selectedArr"
                  :value="item.id"
                >
                  <div>{{item.name}}</div>
                  <div class="color999">{{item.remark}}</div>
                </b-form-checkbox>
              </div>
            </div>
          </vue-perfect-scrollbar>
        </div>
      </b-col>
      <!--已选-->
      <b-col lg="6" md="12" sm="12">
        <div class="bg-f5f5f5">
          <div class="color999 mb-8 pt-8 px-20">已选</div>
          <vue-perfect-scrollbar
            :settings="{maxScrollbarLength: 150}"
            class="selectedWrp"
          >
            <draggable
              v-model="selectedTable"
              class="d-flex flex-wrap"
              group="tagList"
              animation="300"
              dragClass="dragClass"
              ghostClass="ghostClass"
              chosenClass="chosenClass"
              @start=""
              @end="onEnd"
            >
              <div
                class="itemWrp py-20 px-16 d-flex"
                style="border: 1px solid #F5F5FA"
                :key="index"
                v-for="(item, index) in selectedTable">
                <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                <div class="ml-32" style="width: 70%">
                  <div>{{item.name}}</div>
                  <div class="color999">{{item.remark}}</div>
                </div>
                <b-button variant="flat-primary" class="p-0" @click.stop="deleteSelectFun(index)">删除</b-button>
              </div>
            </draggable>
          </vue-perfect-scrollbar>
        </div>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import draggable from 'vuedraggable'
  export default {
    components: {
      draggable
    },
    data() {
      return {
        visible: false,
        selectedArr: [],
        optionalTable: [
          {id: 1, name: '分组名称', remark: '菜单/父级分组', },
          {id: 2, name: '分组名称', remark: '菜单/父级分组'},
          {id: 3, name: '分组名称', remark: '菜单/父级分组'},
          {id: 3, name: '分组名称', remark: '菜单/父级分组'},
          {id: 3, name: '分组名称', remark: '菜单/父级分组'},
        ],
        selectedTable: [
          {id: 1, name: '分组名称1', remark: '菜单/父级分组', },
          {id: 2, name: '分组名称2', remark: '菜单/父级分组'},
          {id: 3, name: '分组名称3', remark: '菜单/父级分组'},
          {id: 3, name: '分组名称3', remark: '菜单/父级分组'},
        ]
      }
    },
    methods: {
      submitFun() {

      },
      deleteSelectFun(index) {
        this.selectedTable.splice(index, 1)
      },
      onEnd(val) {
        console.log("排序之后", this.selectedTable)
      }
    }
  }

</script>

<style lang="scss" scoped>
  .itemWrp{
    width: 100%;
    background-color: #ffffff;
  }
  .optionalWrp{
    width: 100%;
    height: calc(100vh - 390px);
  }
  .selectedWrp{
    width: 100%;
    height: calc(100vh - 350px);
  }
</style>
