<template>
    <Modal v-model="visible" :title="$t('manageLang')" size="lg" :cancel-text="$t('cancel')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center my-20">
            <b-col lg="9" md="10" sm="12">
                <div class="font-weight-bolder">{{ $t('language') }}</div>
                <div class="color999 mb-2">{{ $t('template.langToolTip') }}</div>
                <div class="tableWrp">
                    <draggable
                        v-model="sortList"
                        group="categoryArr"
                        animation="300"
                        dragClass="dragClass"
                        handle=".cursor-pointer"
                        ghostClass="ghostClass"
                        chosenClass="chosenClass"
                        filter=".disableDrag"
                    >
                        <div class="drag-item" v-for="(item, rowIndex) in sortList" :key="rowIndex">
                            <feather-icon icon="ListIcon" size="32" class="cursor-pointer" />
                            <b-input-group class="mx-20 d-flex flex-nowrap flex-fill justify-content-between">
                                <b-form-input maxlength="50" v-model="item.name" :placeholder="$t('placeholder.inputDes')" class="flex-fill" />
                                <b-input-group-append class="w-136 d-flex">
                                    <b-dropdown :text="setLangText(item.code)" variant="outline-primary" toggle-class="w-136 text-truncate" class="flex-fill">
                                        <b-dropdown-item v-for="(option, opIndex) in codeOptions" :key="opIndex" @click="selectLanguageFun(option, rowIndex)">{{ option.codeText }}</b-dropdown-item>
                                    </b-dropdown>
                                </b-input-group-append>
                            </b-input-group>
                            <div class="d-flex align-items-center ml-12">
                                <PlusIcon @click="addBtn(rowIndex)"></PlusIcon>
                                <XIcon class="ml-12" v-if="sortList.length > 1" @click="deleteBtn(rowIndex)"></XIcon>
                            </div>
                        </div>
                    </draggable>
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>
<script>
import { language_create, get_first_language_detail, language_remove, language_list } from '@/api/modules/language';
import draggable from 'vuedraggable';
import { mapState, mapActions } from 'vuex';

export default {
    components: {
        draggable
    },
    data() {
        this.codeOptions = [
            { code: 'zh-hans', codeText: '简体中文', name: this.$t('zh-hans') },
            { code: 'en', codeText: 'English', name: 'English' },
            { code: 'es', codeText: 'Español', name: 'Español' },
            { code: 'diy', codeText: this.$t('diy'), name: this.$t('diy') }
        ];
        return {
            visible: false,
            sortList: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('system', ['list'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
            this.sortList = this.list;
            this.$store.dispatch('system/getLanguageList', this.merchantDetail.merchantId);
            if (this.sortList.length === 0) {
                this.sortList.push({
                    sort: this.sortList.length + 1,
                    name: '',
                    merchantId: this.merchantDetail.merchantId
                });
            }
        }
    },
    methods: {
        addBtn() {
            this.sortList.push({
                sort: this.sortList.length + 1,
                name: this.$t('diy'),
                code: 'diy',
                merchantId: this.merchantDetail.merchantId
            });
        },
        deleteBtn(index) {
            this.sortList.splice(index, 1);
        },
        selectLanguageFun(option, rowIndex) {
            console.log('option====', option);
            console.log('rowIndex====', rowIndex);

            let curItem = this.sortList[rowIndex];
            //判断是否已经添加过该语言
            let already = this.sortList.some((item) => {
                if (item.code === 'diy') {
                    return false;
                } else if (item.code === option.code) {
                    return true;
                }
            });

            if (already) {
                this.$message.show({
                    title: this.$t('hasAddLang'),
                    icon: 'none',
                    variant: 'secondary'
                });
            } else {
                this.$set(this.sortList, rowIndex, {
                    ...curItem,
                    code: option.code,
                    name: option.name
                });
            }
        },
        setLangText(code) {
            if (code === 'diy') {
                return this.$t('diy');
            }
            return code ? this.codeOptions.find((option) => option.code === code)?.codeText : this.$t('selectLangPlease');
        },
        submitFun({ showSubmitLoading }) {
            showSubmitLoading(true);
            //过滤掉没选择语言的
            let list = this.sortList.filter((item) => {
                return item.code;
            });
            list = list.map((item, index) => {
                if (!item.name) {
                    item.name = this.codeOptions.find((option) => option.code === item.code)?.name;
                }
                return {
                    ...item,
                    sort: index
                };
            });
            let data = {
                merchantId: this.merchantDetail.merchantId,
                list: list
            };
            language_create(data)
                .then((res) => {
                    showSubmitLoading(false);
                    this.visible = false;
                    this.$store.dispatch('system/getLanguageList', this.merchantDetail.merchantId).then(() => {
                        get_first_language_detail({ merchantId: this.merchantDetail.merchantId }).then((res2) => {
                            const { name } = res2;
                            this.$store.commit('user/SET_FIRST_LANGUAGE_NAME', name);
                        });
                    });
                })
                .catch((err) => {
                    showSubmitLoading(false);
                });
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .vs__dropdown-toggle {
    border-radius: 0;
}

.drag-item {
    height: 76px;
    background-color: #f5f5fa;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;
}

.tableWrp {
    width: 100%;
    height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;
}
</style>
