<template>
    <Modal v-model="visible" :title="selectedId ? $t('editDemand') : $t('addDemand')" width="60%" class="modals">
        <b-form ref="form" :model="form" :rules="rules" v-loading="loading">
            <b-form-group>
                <b-row>
                    <b-col :cols="6">
                        <div class="mb-16">
                            <span style="color: red; margin-right: 5px">*</span>
                            {{ $t('groupName') }}
                        </div>
                        <b-form-input v-model="form.name" maxLength="50" :placeholder="$t('groupRequird')"></b-form-input>
                    </b-col>
                    <b-col :cols="6">
                        <div class="mb-16">
                            {{ $t('Alt Name') }}
                        </div>
                        <b-form-input v-model="form.altName" :placeholder="$t('Alt Name')" maxLength="50"></b-form-input>
                    </b-col>
                </b-row>
            </b-form-group>
            <b-form-group prop="configList">
                <b-row class="mb-16">
                    <b-col :cols="3">
                        <div>
                            <span style="color: red; margin-right: 5px">*</span>
                            {{ $t('demandName') }}
                        </div>
                    </b-col>
                    <b-col :cols="3">{{ $t('Alt Name') + `（${firstLanguageName}）` }}</b-col>
                    <b-col :cols="3">{{ $t('cost') }}</b-col>
                </b-row>
                <b-row class="demandItem">
                    <div v-for="(item, index) in commonList" :key="index" class="d-flex mb-16" style="width: 100%">
                        <b-col :cols="3">
                            <b-form-input v-model="item.name" :class="{ errorIpt: item.errorIptText }" :placeholder="$t('demandNameRequird')" @input="changeDemand(item)" maxLength="50" />
                            <div class="errText">{{ item.errorIptText }}</div>
                        </b-col>

                        <b-col :cols="3">
                            <b-form-input v-model="item.altName" maxLength="6" :placeholder="$t('Alt Name')"></b-form-input>
                        </b-col>
                        <b-col :cols="3">
                            <div class="input-group">
                                <div class="input-group-prepend">
                                    <span class="input-group-text" id="basic-addon1" style="background-color: rgb(245, 247, 250)">$</span>
                                </div>
                                <b-form-input v-model="item.price" maxLength="6" :placeholder="$t('cost')" @input="priceKeyDownFun(item)"></b-form-input>
                            </div>
                        </b-col>
                        <b-col :cols="3" class="icon">
                            <div class="d-flex justify-content-between" style="margin-top: 5px">
                                <div class="border-btn ml-1" @click="addBtn(index)" v-if="showAddBtn(item, index)">
                                    <feather-icon size="20" icon="PlusIcon" />
                                </div>
                                <div class="border-btn ml-1" @click="deleteBtn(item, index)" v-if="showDeleteBtn(item)">
                                    <feather-icon size="20" icon="XIcon" />
                                </div>
                            </div>
                            <MoveSort class="ml-20" style="align-items: start !important" v-model="commonList" :index="index" @change=""></MoveSort>
                        </b-col>
                    </div>
                </b-row>
            </b-form-group>
        </b-form>
        <template slot="footer">
            <b-button class="cancel-btn mr-20" v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="outline-primary" @click="visible = false">{{ $t('closeBtn') }}</b-button>
            <b-button variant="primary" @click="saveFun" :disabled="btnDisabled">{{ $t('saveAndPublish') }}</b-button>
        </template>
    </Modal>
</template>

<script>
import { mapState } from 'vuex';
import { add_material, get_group_detail, group_update, group_check } from '@/api/modules/demand';
import { validatorNum } from '@/utils/validators';
export default {
    props: {
        salesId: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            form: {
                name: '',
                configList: [{ name: '', price: '' }]
            },
            rules: {
                name: []
            },
            selectedId: null,
            isEdit: false,
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'firstLanguageName']),
        comfirmDisabled() {
            return this.form.name.length;
        },
        btnDisabled() {
            let disabled = false;
            this.form.configList.map((item) => {
                if (!item.name && !item.isDelete) disabled = true;
            });
            return !this.form.name || disabled;
        },
        commonList: {
            get() {
                return this.form.configList.filter((item) => !item.isDelete);
            },
            set(val) {
                const disabledList = this.form.configList.filter((item) => item.isDelete);
                this.form.configList = [...val, ...disabledList];
                // val.map(item => {
                //   this.form.configList.map(target=>{

                //     if(item.id == target.id) {
                //       console.log('ces',item.sort,target.sort)
                //       this.$set(target,'sort',item.sort)
                //     }
                //   })
                // })
            }
        }
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.isEdit = false;
                this.selectedId = null;
                this.form = {
                    name: '',
                    configList: [{ name: '', price: '', merchantId: null }]
                };
            }
        },
        selectedId(val) {
            if (val) {
                this.getDetail(val);
                this.isEdit = true;
            }
        }
    },
    methods: {
        async saveFun() {
            const form = this.deepClone(this.form);
            form.configList.map((item, index) => {
                this.$set(item, 'name', item.name ? item.name.trim() : '');
                this.$set(item, 'altName', item.altName ? item.altName.trim() : '');
            });
            // const check = await this.check(this.form.configList);
            form.configList.map((item, index) => {
                this.$set(item, 'sort', index);
                this.$set(item, 'merchantId', this.$store.state.user.merchantDetail.merchantId);
                this.$set(item, 'price', item.price ? item.price * 100 : 0);
            });
            const param = {
                name: form.name ? form.name.trim() : '',
                altName: form.altName ? form.altName.trim() : '',
                merchantId: this.$store.state.user.merchantDetail.merchantId,
                assMaterialDTO: {
                    optionList: form.configList
                },
                type: 1
            };
            if (this.isEdit) {
                param.id = this.selectedId;
            }
            if (this.isEdit) {
                group_update(param)
                    .then((res) => {
                        this.loading = false;
                        this.$emit('getLists');
                        this.$message.success('success');
                        this.visible = false;
                    })
                    .catch(() => [(this.loading = false)]);
            } else {
                add_material(param)
                    .then((res) => {
                        this.loading = false;
                        this.$emit('getLists');
                        this.$message.success('success');
                        this.visible = false;
                    })
                    .catch(() => [(this.loading = false)]);
            }
        },
        addBtn() {
            this.form.configList.push({ name: '' });
        },
        deleteBtn(item, index) {
            if (this.form.configList.length === 1) {
                return;
            }
            if (item.id) {
                this.$set(item, 'isDelete', 1);
            } else {
                this.form.configList = this.form.configList?.filter((item, i) => index !== i);
            }
        },
        getDetail(id) {
            get_group_detail(id).then((res) => {
                res.optionList.map((item) => {
                    item.price = item.price ? (item.price / 100).toFixed(2) : 0;
                });
                this.form = {
                    name: res.name,
                    altName: res.altName,
                    configList: res.optionList
                };
            });
        },
        //价格验证
        priceKeyDownFun(item) {
            validatorNum(item, 'price');
        },
        //后端重复性验证
        async check(list) {
            this.loading = true;
            const res = await group_check({
                merchantId: this.$store.state.user.merchantDetail.merchantId,
                optionList: list,
                type: 1
            });
            if (res.length > 0) {
                res.map((item) => {
                    this.$set(list[item], 'errorIptText', this.$t('demandNotRepeat'));
                });
                this.loading = false;
                return false;
            } else {
                return true;
            }
        },
        changeDemand(item) {
            this.$set(item, 'errorIptText', null);
        },
        showDeleteBtn(item) {
            if (this.isEdit) {
                return this.form.configList.filter((item) => !item.isDelete).length > 1;
            } else {
                return this.form.configList.length > 1;
            }
        },
        showAddBtn(item, index) {
            if (this.isEdit) {
                const array = this.form.configList.filter((item) => !item.isDelete);
                return index == this.commonList.length - 1 && array.length < 100;
            } else {
                return index == this.form.configList.length - 1 && this.form.configList.length < 100;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.demandItem {
    max-height: 50vh;
    overflow: auto;

    .icon {
        display: flex;
        align-items: center;
    }

    .errText {
        font-size: 12px;
        color: red;
    }

    .errorIpt {
        border: 2px solid red;
    }
}
</style>
