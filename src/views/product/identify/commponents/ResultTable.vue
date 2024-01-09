<template>
    <div class="identify-result">
        <div
            style="height: 40px"
            class="title flex-row justify-content-between align-items-center"
        >
            <span>识别结果</span>
            <div>
                <el-button
                    v-show="menus.length"
                    type="success"
                    @click="importMeal"
                >
                    导入餐品
                </el-button>
<!--                <el-button-->
<!--                    v-show="menus.length"-->
<!--                    :loading="exportLoading"-->
<!--                    @click="exportExcel"-->
<!--                >-->
<!--                    导出Excel-->
<!--                </el-button>-->
                <span class="export-tip">使用次数：{{ exportNumber }}次</span>
            </div>
        </div>
        <el-collapse
            v-show="groups.length"
            class="menu-collapse"
            accordion
            :value="activeCollapse"
        >
            <el-collapse-item
                :name="group.id"
                v-for="(group, index) in groups"
                :key="group.id"
            >
                <template slot="title">
                    <div
                        :class="group.id === selectGroup && 'active-group'"
                        class="menu-groups"
                        @click.stop="switchGroup(group.id)"
                    >
                        {{ group.name }}
                        <span class="menu-badge">{{
                            groupMenus(group.id).length
                        }}</span>
                    </div>
                    <i @click.stop="showModal(group)" class="el-icon-edit"></i>
                    <i
                        title="重新识别"
                        @click.stop="againIdentify(group, index)"
                        class="el-icon-full-screen"
                    ></i>
                    <i
                        @click.stop="deleteGroup(group)"
                        class="el-icon-delete"
                    ></i>
                </template>
                <div class="tableBody">
                    <b-table
                        v-show="groupMenus(group.id).length"
                        ref="dragTable"
                        class="border-e6e6e6"
                        :items="groupMenus(group.id)"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(name)="{ item }">
                            <b-form-input v-model="item.name" />
                        </template>
                        <template #cell(description)="{ item }">
                            <b-form-input v-model="item.description" />
                        </template>
                        <template #cell(basePrice)="{ item }">
                            <b-form-input v-model="item.basePrice" />
                        </template>
                        <template #cell(actions)="{ item, index }">
                            <b-button
                                variant="flat-primary"
                                class="p-0"
                                @click="againIdentify(item, index)"
                            >
                                重新识别
                            </b-button>
                            <b-button
                                variant="flat-primary"
                                class="p-0 ml-12"
                                @click="deleteMenu(item)"
                            >
                                {{ $t("delete") }}
                            </b-button>
                        </template>
                    </b-table>
                </div>
            </el-collapse-item>
        </el-collapse>
        <Modal v-model="visible" title="修改菜单分组" size="sm">
            <b-form-group label="分组名称" class="mx-20 my-32">
                <validation-provider
                    #default="{ errors }"
                    name="分组名称"
                    rules="inputRequired"
                    ref="group"
                >
                    <b-form-input v-model="groupInfo.name" />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <div slot="footer">
                <div>
                    <b-button
                        class="ws-noWrp cancel-btn mr-20"
                        variant="outline-primary"
                        @click="visible = false"
                    >
                        {{ $t("cancel") }}
                    </b-button>
                    <b-button
                        type="primary"
                        class="bg-695AFF"
                        @click="updateGroup"
                    >
                        {{ $t("confirmBtn") }}
                    </b-button>
                </div>
            </div>
        </Modal>
    </div>
</template>

<script>
import { mapState } from "vuex";
import { batch_import_meal } from "@/api/modules/product";
import cloneDeep from "lodash/cloneDeep";
import localXLSX from "@/assets/menuTemplate.xlsx";
import * as ExcelJS from "exceljs";
import { addExportNumber, getExportNumber } from '@/api/modules/common'

export default {
    props: {
        menus: Array,
        groups: Array,
        selectGroup: String,
        switchGroup: Function,
    },
    data() {
        return {
            tableColumns: [
                {
                    key: "name",
                    label: this.$t("menuName"),
                    tdAttr: {
                        width: "200px",
                    },
                },
                {
                    key: "basePrice",
                    label: this.$t("cost"),
                    tdAttr: {
                        width: "150px",
                    },
                },
                {
                    key: "description",
                    label: "描述",
                    tdAttr: {
                        width: "200px",
                    },
                },
                {
                    key: "actions",
                    label: this.$t("actions"),
                    tdAttr: {
                        width: "180px",
                    },
                },
            ],
            groupInfo: {},
            visible: false,
            activeCollapse: "",
            exportLoading: false,
            exportNumber: 0
        };
    },
    created() {
        getExportNumber().then(res=>{
            this.exportNumber=Number(res)
        })
    },
    computed: {
        ...mapState("user", ["userInfo"]),
    },
    methods: {
        groupMenus(id) {
            return this.menus.filter((menu) => menu.groupId === id);
        },
        deleteMenu(menu) {
            const newMenus = this.menus.filter(
                (item) => JSON.stringify(item) !== JSON.stringify(menu)
            );
            this.$emit("updateMenus", newMenus);
        },
        showModal(group) {
            // 深拷贝
            this.groupInfo = cloneDeep(group);
            this.visible = true;
        },
        updateGroup() {
            this.$refs.group.validate().then((result) => {
                if (!result.valid) {
                    return;
                }
                const newGroups = this.groups.map((item) => ({
                    id: item.id,
                    name:
                        item.id === this.groupInfo.id
                            ? this.groupInfo.name
                            : item.name,
                }));
                this.$emit("updateGroups", newGroups);
                this.visible = false;
            });
        },
        deleteGroup(group) {
            this.$bus.$emit("confirmModal", {
                visible: true,
                content: `是否确认删除（${group.name}）菜单分组，其中包含${
                    this.groupMenus(group.id).length
                }个餐品？`,
                confirmCallback: ({ hideModal }) => {
                    const newGroups = this.groups.filter(
                        (item) => item.id !== group.id
                    );
                    this.$emit("updateGroups", newGroups);
                    this.$emit("updateSelectGroup", "");
                    const newMenus = this.menus.filter(
                        (item) => item.groupId !== group.id
                    );
                    this.$emit("updateMenus", newMenus);
                    hideModal();
                },
            });
        },
        importMeal() {
            const meals = this.menus.map((item) => ({
                ...item,
                basePrice: Number(item.basePrice.replace("$", "")) * 100,
            }));
            const data = {
                merchantId: this.userInfo.merchantId,
                meals,
            };
            batch_import_meal(data).then((res) => {
                //增加导出次数
                addExportNumber().then(res=>{
                    this.exportNumber+=1
                })
                this.$message.success("餐品导入成功！");
            });
        },
        deleteEmptyRow(worksheet) {
            // 遍历工作表的每一行，检查是否为空白行，如果是，则删除该行
            for (let row = worksheet.rowCount; row >= 1; row--) {
                const currentRow = worksheet.getRow(row);
                let isEmpty = true;

                // 检查每个单元格是否为空
                currentRow.eachCell((cell) => {
                    if (
                        cell.value !== null &&
                        cell.value !== undefined &&
                        String(cell.value).trim() !== ""
                    ) {
                        isEmpty = false;
                    }
                });

                // 如果整行为空白，则删除行
                if (isEmpty) {
                    worksheet.spliceRows(row, 1);
                }
            }

            return worksheet;
        },
        exportExcel() {
            this.exportLoading = true
            const workbook = new ExcelJS.Workbook();

            // 读取本地文件
            fetch(localXLSX)
                .then((response) => response.arrayBuffer())
                .then((data) => {
                    const arr = new Uint8Array(data);
                    workbook.xlsx.load(arr.buffer).then(async () => {
                        let category = workbook.getWorksheet(2);
                        let items = workbook.getWorksheet(3);

                        category = this.deleteEmptyRow(category);
                        items = this.deleteEmptyRow(items);

                        // 数据填入
                        this.groups.forEach((group) => {
                            if (group.id !== "0") {
                                category?.addRow([group.name, "", "", ""]);
                            }
                            this.groupMenus(group.id).forEach((menu) => {
                                items?.addRow([
                                    group.id !== "0" ? group.name : "",
                                    menu.name,
                                    "",
                                    "",
                                    menu.description,
                                    menu.basePrice,
                                    "Each",
                                    "Yes",
                                    "Yes",
                                    "",
                                ]);
                            });
                            if (group.id !== "0") {
                                items?.addRow([
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                    "",
                                ]);
                            }
                        });
                        const buffer = await workbook.xlsx.writeBuffer();
                        let url = window.URL.createObjectURL(
                            new Blob([buffer], {
                                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                            })
                        );
                        let downloadElement = document.createElement("a");

                        downloadElement.href = url;
                        downloadElement.download = "new_excel.xlsx";
                        document.body.appendChild(downloadElement);
                        //点击下载
                        downloadElement.click();
                        //下载完成移除元素
                        document.body.removeChild(downloadElement);
                        window.URL.revokeObjectURL(url);
                        //增加导出次数
                        addExportNumber().then(res=>{
                            console.log(res)
                            this.exportNumber+=1
                        })
                    });
                })
                .catch((error) => {
                    console.error("Error reading local XLSX file:", error);
                })
                .finally(()=>{
                    this.exportLoading = false
                })
        },
        againIdentify(obj, index) {
            this.$emit("updateMask", {
                visible: true,
                index,
                ...obj,
            });
        },
    },
};
</script>

<style lang="scss" scoped>
.identify-result {
    margin: 20px 16px;

    .title {
        font-size: 20px;
        font-weight: bold;
    }

    .export-tip {
        font-size: 16px;
        font-weight: normal;
        margin-left: 12px;
    }

    .tableBody {
        margin-top: 16px;
    }
}

.menu-collapse {
    margin-top: 20px;

    .menu-groups {
        width: fit-content;
        height: 36px;
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 16px;
        padding: 0 12px;
        border-radius: 8px;

        .menu-badge {
            width: fit-content;
            height: 20px;
            line-height: 20px;
            padding: 0 6px;
            border-radius: 4px;
            background-color: #7367f0;
            color: white;
        }
    }

    .el-icon-edit {
        font-size: 16px;
        margin-left: 12px;
        color: #7367f0;
    }

    .el-icon-full-screen {
        font-size: 16px;
        margin-left: 12px;
        color: #7367f0;
    }

    .el-icon-delete {
        font-size: 16px;
        margin-left: 12px;
        color: #ea5455;
    }

    .active-group {
        background-color: #7367f0;
        color: white;

        .menu-badge {
            background-color: white;
            color: #7367f0;
        }
    }
}
</style>
