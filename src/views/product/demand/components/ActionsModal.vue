<template>
    <el-dialog :visible.sync="visible" :title="selectedId ? $t('editDemand') : $t('addDemand')" width="60%" class="modals">
        <el-form ref="form" :model="form" :rules="rules" v-loading="loading">
            <el-form-item>
                <el-row>
                    <el-col :span="11">
                        <div>
                            <span style="color: red; margin-right: 5px">*</span>
                            {{ $t('groupName') }}
                        </div>
                        <el-input v-model="form.name" maxLength="50" :placeholder="$t('groupRequird')"></el-input>
                    </el-col>
                    <el-col :span="11" :offset="1">
                        <div>
                            {{ $t('Alt Name') }}
                        </div>
                        <el-input v-model="form.altName" :placeholder="$t('Alt Name')" maxLength="50"></el-input>
                    </el-col>
                </el-row>
            </el-form-item>
            <el-form-item prop="configList">
                <el-row>
                    <el-col :span="5">
                        <div>
                            <span style="color: red; margin-right: 5px">*</span>
                            {{ $t('demandName') }}
                        </div>
                    </el-col>
                    <el-col :span="5" :offset="1">{{ $t('Alt Name') + `（${firstLanguageName}）` }}</el-col>
                    <el-col :span="5" :offset="1">{{ $t('cost') }}</el-col>
                </el-row>
                <el-row class="demandItem">
                    <div v-for="(item, index) in commonList" :key="index" class="d-flex mb-16">
                        <el-col :span="5">
                            <el-input v-model="item.name" :class="{ errorIpt: item.errorIptText }" :placeholder="$t('demandNameRequird')" @input="changeDemand(item)" maxLength="50" />
                            <div class="errText">{{ item.errorIptText }}</div>
                        </el-col>

                        <el-col :span="5" :offset="1">
                            <el-input v-model="item.altName" maxLength="6" :placeholder="$t('Alt Name')"></el-input>
                        </el-col>
                        <el-col :span="5" :offset="1">
                            <el-input v-model="item.price" maxLength="6" :placeholder="$t('cost')" @input="priceKeyDownFun(item)"><template slot="prepend">$</template></el-input>
                        </el-col>
                        <el-col :span="5" :offset="1" class="icon">
                            <div class="d-flex justify-content-between" style="margin-top: 5px">
                                <div class="border-btn ml-1" @click="addBtn(index)" v-if="showAddBtn(item, index)">
                                    <feather-icon size="20" icon="PlusIcon" />
                                </div>
                                <div class="border-btn ml-1" @click="deleteBtn(item, index)" v-if="showDeleteBtn(item)">
                                    <feather-icon size="20" icon="XIcon" />
                                </div>
                            </div>
                            <MoveSort class="ml-20" style="align-items: start !important" v-model="commonList" :index="index" @change=""></MoveSort>
                        </el-col>
                    </div>
                </el-row>
            </el-form-item>
        </el-form>
        <template slot="footer">
            <b-button class="cancel-btn mr-20" v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="outline-primary" @click="visible = false">{{ $t('closeBtn') }}</b-button>
            <b-button variant="primary" @click="saveFun" :disabled="btnDisabled">{{ $t('saveAndPublish') }}</b-button>
        </template>
    </el-dialog>
</template>

<script>
import { mapState } from 'vuex';
import { addMaterial, getGroupDetail, groupUpdate, groupCheck } from '@/api/modules/demand';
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
            this.form.configList.map((item, index) => {
                this.$set(item, 'name', item.name ? item.name.trim() : '');
                this.$set(item, 'altName', item.altName ? item.altName.trim() : '');
            });
            const check = await this.check(this.form.configList);
            if (check) {
                this.form.configList.map((item, index) => {
                    this.$set(item, 'sort', index);
                    this.$set(item, 'merchantId', this.$store.state.user.userInfo.merchantId);
                    this.$set(item, 'price', item.price ? item.price * 100 : 0);
                });
                const param = {
                    name: this.form.name ? this.form.name.trim() : '',
                    altName: this.form.altName ? this.form.altName.trim() : '',
                    merchantId: this.$store.state.user.userInfo.merchantId,
                    assMaterialDTO: {
                        optionList: this.form.configList
                    },
                    type: 1
                };
                if (this.isEdit) {
                    param.id = this.selectedId;
                }
                if (this.isEdit) {
                    groupUpdate(param)
                        .then((res) => {
                            this.loading = false;
                            this.$emit('getLists');
                            this.$message.success('success');
                            this.visible = false;
                        })
                        .catch(() => [(this.loading = false)]);
                } else {
                    addMaterial(param)
                        .then((res) => {
                            this.loading = false;
                            this.$emit('getLists');
                            this.$message.success('success');
                            this.visible = false;
                        })
                        .catch(() => [(this.loading = false)]);
                }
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
            getGroupDetail(id).then((res) => {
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
            const res = await groupCheck({
                merchantId: this.$store.state.user.userInfo.merchantId,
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

                return index == this.commonList.length - 1 && array.length < 50;
            } else {
                return index == this.form.configList.length - 1 && this.form.configList.length < 50;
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
