<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('specialDemand')"></SubTitle>
            <div>
                <!-- <el-button type="primary" @click="createFun">
                    <feather-icon icon="PlusIcon" style="color: #ffffff" />
                    <span class="ml-8">{{ $t('addDemand') }}</span>
                </el-button> -->
                <b-button variant="primary" @click="createFun">+ {{ $t('addDemand') }}</b-button>
            </div>
        </div>
        <NoDate v-show="tableData.isNodata" class="default-card pb-40 mt-1" style="height: 65vh" @create="createFun"></NoDate>
        <div v-show="!tableData.isNodata" class="default-card pb-40 mt-1 bodys">
            <div class="bodyHeader">
                <div class="title">{{ $t('all') }}({{ tableData.total }})</div>
                <div class="action">
                    <b-button variant="outline-primary" style="border: 1px solid #e6e6e6 !important; color: #000000; background-color: #ffffff" class="mr-8" @click="openSortTable">
                        {{ $t('groupSort') }}
                    </b-button>
                    <!-- <el-input v-trim :placeholder="$t('demandPlaceholder')" style="width: 20vw" v-model="kewords" class="input-with-select">
                        <el-button type="primary" slot="append" icon="el-icon-search" style="background-color: #8157e9; color: #fff" @click="getList"></el-button>
                    </el-input> -->
                    <b-form @submit="getList">
                        <div class="d-flex">
                            <b-form-input v-trim v-model="kewords" class="search" ref="searchInput" :placeholder="$t('demandPlaceholder')" />
                            <b-button class="search-btn" variant="primary" type="submit">
                                <feather-icon icon="SearchIcon" style="color: #d9d9d9" />
                            </b-button>
                        </div>
                    </b-form>
                </div>
            </div>

            <Table ref="tables" :kewords="kewords" @edit="editFun" @accept="getInfo" @tableEdit="edit"></Table>
        </div>
        <ActionsModal ref="ActionsModal" :salesId="salesId" @getLists="getList"></ActionsModal>
        <SortTable ref="sortTable" :kewords.sync="kewords" @getLists="getList" />
    </div>
</template>

<script>
import Table from './components/Table';
import ActionsModal from './components/ActionsModal';
import NoDate from './components/noDate';
import SortTable from './components/sort';
export default {
    components: {
        Table,
        ActionsModal,
        NoDate,
        SortTable
    },
    data() {
        return {
            kewords: '',
            list: [],
            tableData: {
                list: [],
                total: 0
            },
            salesId: ''
        };
    },
    computed: {},
    created() {},
    methods: {
        createFun() {
            this.$refs.ActionsModal.visible = true;
        },
        paginationFun(val) {
            this.pagination = val;
        },
        editFun(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.salesId = val.id;
            this.$refs.ActionsModal.visible = true;
        },
        getInfo(val) {
            this.tableData = val;
        },
        getList() {
            this.kewords = this.kewords.trim();
            this.$nextTick(() => {
                this.$refs.tables.getList();
            });
        },
        openSortTable() {
            this.$refs.sortTable.visible = true;
        },
        edit(val) {
            this.$refs.ActionsModal.visible = true;
            this.$refs.ActionsModal.selectedId = val?.id;
        }
    }
};
</script>

<style lang="scss" scoped>
.bodys {
    padding: 20px;

    .bodyHeader {
        display: flex;
        justify-content: space-between;

        .title {
            font-size: 20px;
            font-weight: bold;
        }

        .action {
            display: flex;
            .input-with-select {
                margin-left: 5px;
            }
        }
    }
}
</style>
