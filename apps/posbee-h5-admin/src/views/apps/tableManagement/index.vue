<template>
    <div class="w-100">
        <div class="w-100 mb-12 d-flex justify-content-between">
            <div class="d-flex" style="gap: 36px; height: 48px">
                <SubTitle :title="$t('tableManagement')"></SubTitle>
            </div>
            <div class="d-flex align-items-center" style="gap: 16px; height: 40px" v-if="isUseSearchParam || areaList.length">
                <b-input-group style="width: 200px" class="input-area-merge">
                    <b-input-group-prepend is-text>
                        <feather-icon icon="SearchIcon" size="16" style="color: #9a9a9a" @click="searchTable" />
                    </b-input-group-prepend>
                    <b-form-input style="height: 40px" v-model="searchParam" :placeholder="$t('tableSearch')" @keyup.enter="searchTable" />
                </b-input-group>
                <b-button variant="outline-primary" class="cancel-btn" @click="batchTableAddOpen">
                    {{ $t('batchCreateTable') }}
                </b-button>
                <SubmitButton variant="success" :loading="downLoading" @click="duplicateTableName">
                    <feather-icon icon="DownloadIcon" size="16" />
                    {{ $t('tableCodeDownload') }}
                </SubmitButton>
                <b-button variant="primary" @click="tableAddEditOpen()">
                    <feather-icon icon="PlusIcon" size="16" />
                    {{ $t('createTable') }}
                </b-button>
            </div>
        </div>
        <div class="default-card mt-12" v-if="isUseSearchParam || areaList.length">
            <div class="d-flex">
                <!-- 区域列表 -->
                <AreaList :areaList="areaList" :activeAreaId="activeAreaId" @updateActiveArea="updateActiveArea" @getAreaList="getAreaList" />
                <!-- 桌台列表 -->
                <TableList
                    :tableList="tableList"
                    :areaList="completeAreaList"
                    :activeArea="activeArea"
                    :tableTotal="tableTotal"
                    :globalTableTotal="globalTableTotal"
                    :isUseSearchParam="isUseSearchParam"
                    @tableEditOpen="tableAddEditOpen"
                    @getAreaList="getAreaList"
                    @getTableList="getTableList"
                    @changePage="changePage"
                    @updateGlobalTableTotal="handleUpdateGlobalTableTotal"
                />
            </div>
        </div>
        <div class="default-card lunch-hour-empty-area" v-else>
            <div class="content-box">
                <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                    <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                    <path
                        opacity="0.6"
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                        fill="#DCE1E7"
                    />
                    <path
                        d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                        fill="#DBE1EB"
                    />
                </svg>
                <div>{{ $t('startCreateAreaTable') }}</div>
                <b-button variant="primary" class="w-100 mt-16" @click="openAreaAdd">
                    <feather-icon icon="PlusIcon" size="16" />
                    {{ $t('createArea') }}
                </b-button>
            </div>
        </div>

        <!-- 新建区域 -->
        <AreaAdd ref="addArea" @confirm="AreaAddFun" />
        <!-- 新建/编辑桌台 -->
        <TableAdd ref="addTable" :activeArea="activeArea" :areaList="completeAreaList" :tableInfo="tableInfo" @confirm="tableAddFun" />
        <!-- 批量新建桌台 -->
        <TableAddBatch ref="addTableBatch" :activeArea="activeArea" :areaList="completeAreaList" @confirm="tableAddBatchFun" />
    </div>
</template>

<script>
import { area_list, table_page, area_add, table_add, table_add_batch, table_update, table_detail, table_export_qrcode, table_is_duplicate, table_list } from '@/api/modules/tableManage.js';
import AreaAdd from './components/AreaAdd.vue';
import AreaList from './components/AreaList.vue';
import TableList from './components/TableList.vue';
import TableAdd from './components/TableAdd.vue';
import TableAddBatch from './components/TableAddBatch.vue';
import { exportFileFun } from '@/utils/export';
import { mapState } from 'vuex';

export default {
    components: {
        AreaList,
        AreaAdd,
        TableList,
        TableAdd,
        TableAddBatch
    },
    data() {
        return {
            areaList: [],
            completeAreaList: [], //完整的区域列表（桌台搜索关键字为空）
            tableList: [],
            completeTableList: [], //完整的桌台列表（桌台搜索关键字为空）
            tableTotal: 0,
            activeAreaId: null,
            activeArea: null,
            searchParam: '', //桌台搜索关键字
            tableInfo: {}, //桌台信息
            pagination: {
                pageSize: 25,
                pageNum: 1
            },
            downLoading: false, //下载按钮动画
            isUseSearchParam: false, //是否使用了桌台搜索
            globalTableTotal: 0 //全局桌台总数（整个店铺）
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.initData();
    },
    watch: {
        pagination: {
            handler(newVal) {
                this.getTableList();
            },
            deep: true
        }
    },
    methods: {
        //初始化数据
        async initData() {
            await this.getAreaList();
            // 在 getAreaList 之后，直接使用已有的区域列表数据计算总数
            await this.getGlobalTableTotal(this.completeAreaList);
        },
        //获取区域列表
        async getAreaList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                searchParam: this.searchParam,
                orderBy: 'asc'
            };
            const res = await area_list(params);
            if (!this.searchParam) {
                this.completeAreaList = res;
            }
            this.areaList = res;
            this.isUseSearchParam = this.searchParam ? true : false;
        },
        //获取桌台列表
        async getTableList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                areaId: this.activeAreaId,
                searchParam: this.searchParam,
                orderBy: 'asc',
                ...this.pagination
            };
            const res = await table_page(params);
            if (!this.searchParam) {
                this.completeTableList = res.list;
            }
            this.tableList = res.list;
            this.tableTotal = res.total;
        },
        //获取桌台详情
        async getTableDetail(tableId) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                tableId
            };
            const res = await table_detail(params);
            this.tableInfo = res;
        },
        //桌台搜索
        searchTable() {
            //防抖
            this.debounceFun(async () => {
                await this.getAreaList();
            }, 500)();
        },
        //切换区域
        updateActiveArea(item) {
            if (item) {
                this.activeArea = item;
                this.activeAreaId = item.areaId;
                this.getTableList();
            } else {
                this.activeArea = null;
                this.activeAreaId = null;
                this.tableList = [];
            }
        },
        //新建区域
        AreaAddFun(form) {
            const params = {
                shopId: this.merchantDetail.merchantId,
                name: form.name
            };
            area_add(params)
                .then(async () => {
                    this.$message.success();
                    await this.getAreaList();
                    await this.getGlobalTableTotal(this.completeAreaList);
                    this.$refs.addArea.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addArea.cancel();
                });
        },
        //打开新建/编辑桌台弹窗
        async tableAddEditOpen(item) {
            if (item) {
                await this.getTableDetail(item.tableId);
            } else {
                this.tableInfo = {};
            }
            this.$refs.addTable.visible = true;
        },
        //新建桌台
        tableAddFun(form) {
            const params = {
                shopId: this.merchantDetail.merchantId,
                ...form
            };
            if (form.tableId) {
                table_update(params)
                    .then(async () => {
                        this.$message.success();
                        await this.getAreaList();
                        await this.getGlobalTableTotal(this.completeAreaList);
                        this.$refs.addTable.cancel();
                    })
                    .catch((error) => {
                        console.log(error.msg);
                        this.$refs.addTable.cancel();
                    });
            } else {
                table_add(params)
                    .then(async () => {
                        this.$message.success();
                        await this.getAreaList();
                        await this.getGlobalTableTotal(this.completeAreaList);
                        this.$refs.addTable.cancel();
                    })
                    .catch((error) => {
                        console.log(error.msg);
                        this.$refs.addTable.cancel();
                    });
            }
        },
        //批量新建桌台打开
        async batchTableAddOpen() {
            this.$refs.addTableBatch.visible = true;
        },
        //批量新建桌台提交
        tableAddBatchFun(form) {
            let params = [];
            const { areaId, prefix, startNum, endNum, peopleNumber, remarks } = form;
            const length = endNum - startNum;
            for (let index = 0; index < length + 1; index++) {
                params.push({
                    shopId: this.merchantDetail.merchantId,
                    areaId,
                    name: `${prefix ? prefix : ''}${Number(startNum) + index}`,
                    peopleNumber,
                    remarks
                });
            }
            table_add_batch(params)
                .then(async () => {
                    this.$message.success();
                    await this.getAreaList();
                    await this.getGlobalTableTotal(this.completeAreaList);
                    this.$refs.addTableBatch.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addTableBatch.cancel();
                });
        },
        //编辑桌台
        tableEditFun(form) {
            const params = {
                shopId: this.merchantDetail.merchantId,
                ...form
            };
            table_update(params)
                .then(() => {
                    this.$message.success();
                    this.getTableList();
                    this.$refs.addTable.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addTable.cancel();
                });
        },
        //打开添加区域
        openAreaAdd() {
            this.$refs.addArea.visible = true;
        },
        //桌台名称重复判断
        duplicateTableName() {
            this.downLoading = true;
            table_is_duplicate({ merchantId: this.merchantDetail.merchantId })
                .then(() => {
                    this.downloadCode();
                })
                .catch((error) => {
                    this.downLoading = false;
                    console.log(error.msg);
                });
        },
        //桌台码下载
        downloadCode() {
            table_export_qrcode({ merchantId: this.merchantDetail.merchantId })
                .then((res) => {
                    console.log('res,res', res);
                    this.downLoading = false;
                    exportFileFun(res, 'QrCode', 'zip');
                })
                .catch((error) => {
                    this.downLoading = false;
                });
        },
        //切换分页
        changePage(pagination) {
            this.pagination = pagination;
        },
        //处理更新全局桌台总数（在获取区域列表后）
        async handleUpdateGlobalTableTotal() {
            // 如果已有区域列表数据，直接使用，避免重复调用接口
            // getAreaList 事件会在 updateGlobalTableTotal 之前触发并更新 completeAreaList
            // 所以这里直接使用已有的数据
            if (this.completeAreaList && this.completeAreaList.length > 0) {
                await this.getGlobalTableTotal(this.completeAreaList);
            } else {
                // 如果没有数据，先获取区域列表
                await this.getAreaList();
                await this.getGlobalTableTotal(this.completeAreaList);
            }
        },
        //获取全局桌台总数
        async getGlobalTableTotal(areaList = null) {
            try {
                // 使用传入的区域列表，如果没有则使用已有的完整区域列表，完全避免重复调用接口
                const areas = areaList || this.completeAreaList;

                if (!areas || areas.length === 0) {
                    this.globalTableTotal = 0;
                    return;
                }

                // 遍历所有区域，获取每个区域的桌台数量
                // 只获取总数，不传递 searchParam 和 pagination，避免不必要的数据传输
                const promises = areas.map(async (area) => {
                    const tableParams = {
                        merchantId: this.merchantDetail.merchantId,
                        areaId: area.areaId, // 使用当前区域的 areaId
                        orderBy: 'asc',
                        searchParam: this.searchParam ? this.searchParam : '',
                        pageSize: 1, // 只需要总数，不需要数据
                        pageNum: 1
                    };
                    const res = await table_page(tableParams);
                    return res?.total || 0;
                });

                const totals = await Promise.all(promises);
                const total = totals.reduce((sum, count) => sum + count, 0);
                this.globalTableTotal = total;
            } catch (error) {
                console.log(error);
                this.globalTableTotal = 0;
            }
        }
    }
};
</script>

<style scoped lang="scss">
.lunch-hour-empty-area {
    height: calc(100vh - 290px);
    margin: 12px auto 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    .content-box {
        // width: 220px;
        text-align: center;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        .import-btn {
            margin-left: 16px;
            color: #7367f0 !important;
            border-color: #7367f0 !important;
            background-color: #fff !important;
        }
    }
}
</style>
