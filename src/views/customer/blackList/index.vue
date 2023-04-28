<template>
    <div class="default-card pb-24">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="黑名单"></SubTitle>
            <div>
                <b-button class="mr-2" size="md" variant="primary" @click="isAddModal = true">添加黑名单</b-button>
                <b-button size="md" variant="primary">解除黑名单</b-button>
            </div>
        </div>
        <!-- search form-->
        <b-form class="px-40 pt-40">
            <b-row>
                <b-col class="d-flex align-items-center flex-wrap">
                    <!--手机号-->
                    <b-form-group :label="$t('mobile')" label-for="input-default">
                        <b-form-input v-model="kewords" :placeholder="$t('placeholder.nameAndMobile')" />
                    </b-form-group>
                    <div class="ml-lg-4 ml-md-1 ml-sm-0">
                        <!--查询-->
                        <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94"
                            @click="queryList">
                            {{ $t('query') }}
                        </b-button>
                        <!--重置-->
                        <b-button class="resetBtn w-94 cancel-btn" @click="resetSearchBtn" variant="outline-primary">{{
                            $t('reset') }}
                        </b-button>
                    </div>
                </b-col>
            </b-row>
        </b-form>
        <!-- table -->
        <b-table ref="blackListTable" class="position-relative" :items="list" responsive :fields="tableColumns"
            primary-key="id" show-empty :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox-group v-model="selectedArr" @change="checkboxChangeFun">
                    <b-form-checkbox :value="item.id"></b-form-checkbox>
                </b-form-checkbox-group>
            </template>
            <!-- Column: Actions -->
            <template #cell(actions)="data">
                <b-button variant="flat-primary" class="p-0" @click="editbtn">编辑</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="">解除黑名单</b-button>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="(val) => { }" />

            <AddModal :isAddModal="isAddModal"></AddModal>
    </div>
</template>
<script>
import AddModal from "./components/add.vue";
export default {
    components:{
        AddModal
    },
    data() {
        return {
            tableColumns: [
                { key: 'check', label: '', width: '50px' },
                { key: 'mobile', label: this.$t('mobile') },
                { key: 'notes', label: this.$t('notes') },
                { key: 'createdTime', label: this.$t('createdTime') },
                { key: 'actions', label: this.$t('actions') },
            ],
            list: [
                { mobile: "2552146-44", notes: "霸王餐", createdTime: "2022-12-09 09:26 PM" },
                { mobile: "2552146-44", notes: "霸王餐", createdTime: "2022-12-09 09:26 PM" },
            ],
            isAddModal: false,
            kewords:'',
            orderStatusOptions:[],
            orderStatus: '',
            datePicker:[]
        };
    },
    methods:{
        editbtn(){},
        mobileDataChange(){},
        editbtn(){},
        editbtn(){},
        editbtn(){},
    }
}



</script>
<style lang="scss" scoped>
.resetBtn {
    margin-left: 20px;
}
</style>