<template>
    <!--口味加料库-->
    <div class="default-card p-40 mt-12" id="Charging">
        <div class="d-flex align-items-center" style="gap: 36px">
            <div class="color333 font-weight-bolder font-medium-4 mb-24">
                {{ $t('charge') }}
            </div>
        </div>
        <b-row>
            <b-col xl="12" lg="12" md="12" sm="12">
                <b-table
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive
                    :fields="tableColumns"
                    show-empty
                    primary-key="sort"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(sort)="{ item }">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                    </template>
                    <template #cell(actions)="{ item, index }">
                        <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun(item, index)">{{ $t('delete') }}</b-button>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button class="px-40" variant="outline-primary" @click="openAddChargin">
            {{ $t('addModifierGroup') }}
        </b-button>
        <AddChargingModal ref="AddChargingModal" :sortList.sync="currentList" :deleteList.sync="deleteList" @addMaterial="addMaterial"></AddChargingModal>
    </div>
</template>

<script>
import AddChargingModal from './AddChargingModal';
import { Sortable } from 'sortablejs';
import i18n from '@/libs/i18n';

export default {
    components: {
        AddChargingModal
    },
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'name', label: i18n.t('chargeName') },
            { key: 'optionListText', label: i18n.t('modifierName') },
            { key: 'optionSetting', label: i18n.t('optionSetting') },
            { key: 'actions', label: i18n.t('actions') }
        ];
        return {
            //初始数据
            initMaterialAssLhList: [],
            //显示的默认数据
            sortList: [],
            //当前表格数据
            currentList: [],
            //保存“删除”的默认数据
            deleteList: [],
            //新增数据
            addList: []
        };
    },
    computed: {
        materialAssLhList() {
            return [...this.deleteList, ...this.sortList];
        }
    },
    watch: {
        initData(newVal) {
            const { materialAssLhList } = newVal;
            this.initMaterialAssLhList = materialAssLhList;
            this.sortList = (materialAssLhList || []).map((item, index) => {
                let optionListText = item.optionList
                    ?.map((obj) => {
                        return `${obj.name}($${Number(obj.price) / 100})`;
                    })
                    .join('、');
                return {
                    ...item,
                    optionListText,
                    optionSetting: this.setOptionSetting(item),
                    name: item.materialName,
                    id: item.materialId,
                    sort: index + 1
                };
            });
        }
    },
    mounted() {
        this.initSort(this.$refs.dragTable);
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        deleteFun(val, index) {
            //如果有assId，表示是服务器下发，需要修改isDelete
            if (val.assId) {
                //判断数组中是否已经存在
                if (!this.deleteList.some((item) => item.materialId === val.materialId)) {
                    this.deleteList.push({
                        ...val,
                        isDelete: 1
                    });
                }
            }
            this.sortList.splice(index, 1);
            this.sortList.map((item, index) => (item.sort = index + 1));
        },
        openAddChargin() {
            this.currentList = this.sortList;
            this.$refs.AddChargingModal.visible = true;
        },

        //添加口味加料库
        addMaterial(selectedList) {
            this.deleteList = []; //清空被删除数组
            selectedList.map((newObj, index) => {
                //遍历新勾选的数组
                newObj.optionSetting = this.setOptionSetting(newObj);
                newObj.materialId = newObj.id;
                newObj.sort = index + 1;
            });
            //获取服务器下发被删除的记录
            let delObjlist = this.initMaterialAssLhList.filter((item1) => !selectedList.some((newObj) => item1.materialId === newObj.materialId));
            delObjlist.map((delObj) => {
                this.deleteList.push({
                    ...delObj,
                    isDelete: 1
                });
            });
            this.sortList = selectedList;
            // this.sortList.map((item, index) => item.sort = index + 1)
        },
        //选项设置文案
        setOptionSetting(item) {
            const minNum = item.minNum ? `${this.$t('isRequired')}${item.minNum}` : '';
            const maxNum = item.maxNum ? `${this.$t('maxSelect')}${item.maxNum}` : '';
            const symbol = minNum && maxNum ? ',' : '';
            let optionSetting = minNum + symbol + maxNum;
            optionSetting = optionSetting ? optionSetting : this.$t('noLimitNum');
            return optionSetting;
        },
        initSort(element) {
            this.$nextTick(() => {
                const el = element.$el.querySelectorAll('.table > tbody')[0];
                this.sortable = Sortable.create(el, {
                    ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                    onEnd: ({ newIndex, oldIndex }) => {
                        let newList = [...this.sortList];
                        this.sortList = [];
                        let temp = newList[oldIndex];
                        newList.splice(oldIndex, 1);
                        newList.splice(newIndex, 0, temp);
                        this.$nextTick(() => {
                            this.sortList = newList.map((item, index) => {
                                item.sort = index + 1;
                                return item;
                            });
                        });
                    },
                    handle: '.cursor-pointer'
                });
            });
        }
    }
};
</script>

<style></style>
