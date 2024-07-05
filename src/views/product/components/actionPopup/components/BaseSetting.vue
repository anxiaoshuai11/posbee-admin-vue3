<template>
    <!--基础信息-->
    <div class="default-card p-40" id="BaseSetting">
        <div class="color333 font-weight-bolder font-medium-4 mb-24">
            {{ $t('baseInfo') }}
        </div>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group class="form-group-required">
                    <template #label>
                        <div class="flex-bt">
                            <span>{{ $t('mealName') }}</span>
                            <span class="mr-10 color999 cp" @click="copyIt(baseForm.pluId)" v-if="thirdPluChannels">PLU: {{ baseForm.pluId || '-' }}</span>
                        </div>
                    </template>
                    <validation-provider #default="{ errors }" :name="$t('mealName')" rules="required">
                        <b-form-input v-model="baseForm.name" maxlength="100" :placeholder="$t('mealNameRequire')" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group class="form-group-required" :label="$t('mealGroup')">
                    <validation-provider #default="{ errors }" :name="$t('mealGroup')" rules="required">
                        <v-select
                            v-model="selectedOption"
                            :options="groupOption"
                            label="name"
                            :clearable="false"
                            :placeholder="$t('placeholder.selectGroup')"
                            :selectable="(option) => !option.disabled"
                            @input="groupChangeFun"
                        >
                            <template #option="{ name, level }">
                                <span :class="optionClassFun(level)">{{ name }}</span>
                            </template>
                        </v-select>
                        <!-- <b-button variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 d-lg-flex d-none align-items-center text-nowrap" @click="$refs.groupModal.visible = true">
                                <feather-icon icon="PlusIcon" size="16" />
                                {{ $t("createdCategory") }}
                            </b-button> -->
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row class="mt-20">
            <b-col lg="6" md="12" sm="12">
                <b-form-group :label="$t('mealDes')">
                    <b-form-textarea id="textarea-default" v-model="baseForm.description" :placeholder="$t('mealDes')" rows="4" maxlength="800" />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="12" sm="12">
                <b-form-group class="d-flex" :label="$t('mealImg')">
                    <PUpload class="meal-img d-flex" :limit="1" :fileList.sync="fileList" cropper showMeal :cropperOptions="cropperOptions" @onSuccess="imgSuccess">
                        <div slot="description" class="color999 ml-20 d-flex align-items-center w-200">
                            {{ $t('mealImgFormat') }}
                        </div>
                    </PUpload>
                </b-form-group>
            </b-col>
        </b-row>
        <AddGroup ref="addGroup" @confirm="createGroup" />
    </div>
</template>

<script>
import { menu_create, meal_copy_name, menu_others_list } from '@/api/modules/product.js';
import AddGroup from '@/views/product/components/AddGroup.vue';
import { mapState } from 'vuex';
export default {
    components: { AddGroup },
    props: {
        initData: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            selectedOption: {},
            oldSelectedOption: {},
            groupOption: [],
            createdName: '',
            baseForm: {
                name: '',
                menuId: null,
                image: '',
                description: '',
                lunchHourEnable: 0
            },
            fileList: [],
            cropperOptions: {
                centerBox: true,
                fixed: true,
                fixedNumber: [3, 2],
                infoTrue: true,
                full: true
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'activeGroupId', 'menuType', 'activeMenuId', 'thirdPluChannels']),
        ...mapState('mealList', ['actionPopup'])
    },
    watch: {
        groupOption: {
            handler(newVal) {
                if (this.createdName) {
                    this.selectedOption = newVal.find((item) => item.name === this.createdName);
                    this.createdName = '';
                } else if (this.baseForm.menuId) {
                    this.selectedOption = newVal.find((item) => item.menuId === this.baseForm.menuId);
                } else {
                    this.selectedOption = newVal.find((item) => item.menuId === this.activeGroupId);
                }
                newVal.map((item) => {
                    if (item.childMenuList?.length) {
                        item.disabled = true;
                    }
                });
            },
            deep: true
        },
        //select当前选中
        selectedOption: {
            handler(newVal) {
                if (newVal?.menuId) {
                    this.oldSelectedOption = newVal;
                    this.baseForm.menuId = newVal?.menuId || null;
                }
            }
        },
        fileList(newVal) {
            this.baseForm.image = newVal[0]?.url || '';
        },
        async initData(newVal) {
            let { name, id, menuId, image, description, lunchHourEnable, pluId } = newVal;
            if (this.actionPopup.copy) {
                // 匹配最后一个 "copy" 后的数字并加一
                const match = name.match(/copy(\d+)$/);
                let copyCount = 1;
                if (match) {
                    copyCount = parseInt(match[1]) + 1;
                    // 移除原始名称中的 "copyn" 部分
                    name = name.replace(/ copy\d+$/, '');
                }

                // 构建新的餐品名称
                name = `${name} copy${copyCount}`;
            }
            this.baseForm = {
                name,
                menuId,
                pluId,
                image,
                description,
                lunchHourEnable
            };
            if (newVal.image) {
                this.fileList = [
                    {
                        name: '',
                        url: newVal.image
                    }
                ];
            }
        }
    },
    created() {
        this.$nextTick(() => {
            this.getMenuList();
        });
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //获取菜单列表
        getMenuList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: 1, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: '',
                mealName: ''
            };
            // let res = await menu_others_list(params)
            let res = JSON.parse(JSON.stringify(this.groupsList));

            res.push({
                menuId: null,
                name: `${'+ ' + this.$t('createdCategory')}`
            });
            this.groupOption = [];
            this.setGroupOption(res);
        },
        //添加分组
        createGroup(obj) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: obj.name,
                description: obj.description,
                level: 1,
                pid: this.activeMenuId
            };
            menu_create(params)
                .then(() => {
                    this.createdName = params.name;
                    this.$message.success();
                    this.getMenuList();
                    this.$refs.addGroup.cancel();
                })
                .catch((error) => {
                    console.log(error.msg);
                    this.$refs.addGroup.cancel();
                });
        },
        //树形转扁平
        setGroupOption(arr) {
            arr.map((item) => {
                if (item.level !== 0) {
                    this.groupOption.push(item);
                }
                if (item.childMenuList?.length) {
                    this.setGroupOption(item.childMenuList);
                }
            });
        },
        optionClassFun(level) {
            if (level === 2) {
                return 'pl-20';
            }
            if (level === 3) {
                return 'pl-40';
            }
            return '';
        },
        groupChangeFun(val) {
            if (!val.menuId) {
                this.selectedOption = this.oldSelectedOption;
                this.$refs.addGroup.visible = true;
            }
        },
        copyIt(link) {
            if (link) {
                this.$copyText(link)
                    .then(() => {
                        this.$message.success(this.$t('copySuccess'));
                    })
                    .catch((err) => {
                        this.$message.error(this.$t('copyFailed'));
                    });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep .el-upload--picture-card {
    width: 114px;
    height: 114px;
}

::v-deep .el-upload {
    width: 114px;
    height: 114px;
    line-height: 112px;
}

::v-deep .el-upload-list--picture-card .el-upload-list__item-thumbnail {
    width: 114px;
    height: 114px;
    line-height: 112px;
}

::v-deep .el-upload-list--picture-card .el-upload-list__item {
    width: 114px;
    height: 114px;
}

.cp {
    cursor: pointer;
}
</style>
