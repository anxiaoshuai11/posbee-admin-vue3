<template>
    <div class="mt-2 px-2">
        <b-form class="pb-20" v-show="activeIndex === 2">
            <b-row>
                <b-col cols="12" lg="3" md="4">
                    <!--备注-->
                    <b-form-group label="备注" label-for="input-default">
                        <b-form-input v-model="form.keyword" placeholder="餐品名称" />
                    </b-form-group>
                </b-col>
                <b-col cols="12" lg="3" md="4" class="d-flex align-items-center">
                    <!--查询-->
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="">
                        {{ $t('query') }}
                    </b-button>
                    <!--重置-->
                    <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary">
                        {{ $t('reset') }}
                    </b-button>
                </b-col>
            </b-row>
        </b-form>
        <el-table :data="tableData" row-key="id" :tree-props="{ children: 'children', hasChildren: 'hasChildren' }">
            <el-table-column v-for="(item, index) in  tableColumns" :prop="item.prop">
                <template #header>
                    <div class="d-flex align-items-center">
                        <div class="mr-2">{{ item.label }}</div>
                        <div>
                            <el-dropdown trigger="click">
                                <span class="el-dropdown-link">
                                    <feather-icon icon="MoreVerticalIcon" size="16" class="text-body align-middle mr-25" />
                                </span>
                                <el-dropdown-menu slot="dropdown">
                                    <el-dropdown-item>{{ $t('reset') }}</el-dropdown-item>
                                    <el-dropdown-item>清空</el-dropdown-item>
                                </el-dropdown-menu>
                            </el-dropdown>
                        </div>
                    </div>
                </template>
                <template slot-scope="scope">
                    <b-form-input v-if="item.label !== '默认名称'" v-model="scope.row[item.prop]"></b-form-input>
                    <div v-else>{{ scope.row[item.prop] }}</div>
                </template>
            </el-table-column>
        </el-table>
    </div>
</template>

<script>
export default {
    props: {
        activeIndex: {
            type: Number,
            dafault: null,
        }
    },
    data() {
        return {
            tableColumns: [
                { prop: "date", label: "默认名称" },
                { prop: "name", label: "语言名称" },
                { prop: "a", label: "语言名称" },
                { prop: "b", label: "语言名称" },
                { prop: "c", label: "语言名称" },
            ],
            tableData: [
                { date: "菜品名称", name: "苹果", a: '苹果' },
                { date: "菜品名称", name: "香蕉", a: '香蕉' },
            ],
            form: {

            },
        };
    },
}


</script>