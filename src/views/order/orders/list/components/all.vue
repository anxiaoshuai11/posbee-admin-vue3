<template>
    <div >
        <b-table
        class="mt-40"
        :items="tableData"
        responsive="lg"
        :fields="tableColumns"
        show-empty
        primary-key="id"
        no-sort-reset
        :sort-by.sync="sortBy"
        :sort-desc.sync="sortDesc"
        hover
        :empty-text="$t('tableNoData')"
        >
      <template v-slot:head(check)="{item}">
        <b-form-checkbox  v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
      </template>
      <template #cell(check)="{item}">
        <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
          <b-form-checkbox :value="item.id"></b-form-checkbox>
        </b-form-checkbox-group>
      </template>
      <template #cell(createTime)="{item}">
        <div class="ws-noWrp">
          <div class="color333">{{item.createdTime}}</div>
        </div>
      </template>
      <template #cell(actions)="{item}">
        <b-button variant="flat-primary" class="p-0" @click="editbtn">编辑</b-button>
        <b-button variant="flat-primary" class="p-0 ml-24" @click="">更多</b-button>
      </template>
    </b-table>
    <Pagination
      :tableData="tableData"
      :totalRows="totalRows"
      @pagination="(val) => {}"
    />
    <!-- <RefundModal :isShowDialog="isShowDialog" @dialogClose="dialogClose"></RefundModal> -->
    <DetailModal :isShowDialog="isShowDialog" @dialogClose="dialogClose"></DetailModal>
    </div>
</template>

<script>
import RefundModal from "./refundModal.vue"
import DetailModal from "./detailModal.vue"
export default{
    components:{
      RefundModal,
      DetailModal
    },
    props:{
      tableColumns: {
        type:Array,
        dafault:()=>{[]}
      }
    },
    data() {
      
        return {
            tableData: [
            {id: 1, name: '111', sort: 1, createdTime: Date.now()},
            {id: 2, name: '111', sort: 2, createdTime: Date.now()},
            {id: 3, name: '111', sort: 3, createdTime: Date.now()},
            ],
            isShowDialog:false
        };
    },
    methods:{
      editbtn(){
        this.isShowDialog = true
        console.log("111",this.isShowDialog);
      },
      dialogClose(){
        this.isShowDialog = false
      }
    }
}

</script>