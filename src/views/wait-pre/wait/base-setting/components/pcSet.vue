<template>
    <div>
        <div class="header mt-2 d-flex mb-20 pl-20 scroll">
            <!--人数规模名称-->
            <div class="w-120 shrink">{{ $t("namePopulationSize") }}</div>
            <!--规模前缀-->
            <div class="w-120 ml-48 shrink">{{ $t("scalePrefix") }}</div>
            <!--人数范围-->
            <div class="w-300 ml-48 shrink">{{ $t("numberRange") }}</div>
            <!--短信提醒-->
            <div class="w-120 ml-48 shrink">{{ $t('smsReminder') }}</div>
        </div>
        <validation-observer ref="partyForm" #default="{ invalid }">
            <div class="setWrp scroll bgF5F5FA" v-for="(item, index) in peopleArr" :key="index">
                <div class="scale pt-16 pr-28 pb-16 pl-20">
                    <div class="d-flex">
                        <!--人数规模名称-->
                        <div class="shrink">
                            <validation-provider #default="{ errors }" :name="$t('namePopulationSize')" rules="max:10">
                                <b-form-input type="text" class="w-120" v-model="item.tableName"
                                              :placeholder="$t('namePopulationSize')"/>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                        <!--规模前缀-->
                        <div class="ml-48 shrink">
                            <validation-provider #default="{ errors }" :name="$t('scalePrefix')" rules="max:10">
                                <b-form-input type="text" class="w-120" v-model="item.serialName"
                                              :placeholder="$t('scalePrefix')"/>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </validation-provider>
                        </div>
                        <!--人数范围-->
                        <div class="d-flex align-items-center ml-48 shrink">
                            <b-form-input type="number" class="w-120 font13" v-model="item.minNum"
                                          :placeholder="$t('numberRange')" min="0"/>
                            <span class="pl-16 pr-16">—</span>
                            <b-form-input type="number" class="w-120 font13" v-model="item.maxNum"
                                          :placeholder="$t('numberRange')" min="0"/>
                        </div>
                        <!-- 短信提醒 -->
                        <div class="d-flex align-items-center ml-48 pl-20 shrink">
                            <b-form-checkbox v-model="item.residueTableEnable" name="check-button" switch inline>
                            </b-form-checkbox>
                            <!--当前面等待的剩余桌数为-->
                            <div class="color333">{{ $t('sendSmsReminder')}}</div>
                            <!--桌-->
                            <b-input-group class="tableNum-input ml-16 mr-16">
                                <b-form-input :class="{redBorder:item.isFail}" type="number"
                                              v-model="item.residueTableNum"/>
                            </b-input-group>
                            <!-- <b-input-group class="tableNum-input ml-16 mr-16">
                                <AppendInput type="text" v-model="item.residueTableNum" :validationProviderName="$t('positiveIntegersOnly')" rules="required" isForm :classArr="['w-48']" :maxLength="3">
                                </AppendInput>
                            </b-input-group> -->

                            <div class="d-flex align-items-center shrink">
                                <!--开始发送餐桌准备就绪提醒短信-->
                                <div class="mr-20 color333">{{ $t('tableLeftReminder') }}</div>

                            </div>
                        </div>
                        <b-button class="p-0 ml-40 shrink" variant="flat-danger" @click="deleteScaleFun(index)">{{
                            $t("delete")
                            }}
                        </b-button>
                    </div>
                </div>
            </div>
        </validation-observer>
        <div class="mt-20">
            <!--新增规模-->
            <b-button class="p-0" variant="flat-primary" @click="addScaleFun">+ {{ $t("newScale") }}</b-button>
        </div>
        <div class="mt-40">
            <!--保存-->
            <b-button class="w-94" variant="primary" @click="saveBtn">{{
                $t("save")
                }}
            </b-button>
        </div>
    </div>
</template>

<script>
    import {wait_setting_party} from "@/api/modules/wait";
    import {mapState} from "vuex";
    import error from "@/views/pages/miscellaneous/Error.vue";

    export default {
        props: {
            peopleSet: {
                type: Array,
                default: () => [],
            },
        },
        data() {
            return {
                peopleArr: [],
            };
        },
        computed: {
            ...mapState("user", ["userInfo"]),
        },
        watch: {
            peopleSet: {
                handler(newVal) {
                    this.peopleArr = JSON.parse(JSON.stringify(newVal));
                    this.peopleArr.map(item => {
                        item.residueTableEnable = item.residueTableEnable ? true : false
                        item.isFail = false
                    })
                },
                immediate: true,
                deep: true
            },
        },
        methods: {
            addScaleFun() {
                if (this.$permissionIntercept(this.$route.name)) return;
                const {peopleArr} = this;
                let obj = {
                    tableName: "",
                    serialName: "",
                    minNum: "",
                    maxNum: "",
                    residueTableEnable: false,
                    residueTableNum: 0,
                    isFail: false
                };
                if (this.peopleArr.length > 0) {
                    let lastObj = this.peopleArr[peopleArr.length - 1];
                    obj.minNum = Number(lastObj.maxNum) ? Number(lastObj.maxNum) + 1 : "";
                }
                this.peopleArr.push(obj);
            },
            deleteScaleFun(index) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$bus.$emit("confirmModal", {
                    visible: true,
                    content: this.$t("confirm.deleteNumberRange"),
                    confirmCallback: ({hideModal}) => {
                        this.peopleArr = this.peopleArr.filter((item, i) => index !== i);
                        hideModal();
                    },
                });
            },
            checkFrom() {
                return new Promise((resolve, reject) => {
                    let error = {
                        check: true,
                        msg: "",
                    };
                    error.check = this.peopleArr.every((item) => {
                        item.tableName = item.tableName.trim()
                        item.serialName = item.serialName.trim()
                        if (item.tableName === null || item.tableName === "") {
                            error.msg = this.langReplace(this.$t('cannotEmpty'), this.$t("namePopulationSize"))
                            return false;
                        }
                        if (item.serialName === null || item.serialName === "") {
                            error.msg = this.$t('scaleCannotEmpty')
                            return false;
                        }
                        if (item.minNum === null || item.minNum === "") {
                            error.msg = this.langReplace(this.$t('cannotEmpty'), this.$t("numberRange"))
                            return false;
                        }
                        if (item.maxNum < 0 || item.minNum < 0) {
                            error.msg = this.langReplace(this.$t('peopleRangeErrorText2'), item.tableName)
                            return false;
                        }
                        if (item.maxNum && Number(item.maxNum) < Number(item.minNum)) {
                            error.msg = this.langReplace(this.$t('peopleRangeErrorText3'), item.tableName)
                            return false;
                        }
                        const regex = /^[1-9]\d*$/;
                        if (!regex.test(item.residueTableNum)) {
                            item.isFail = true
                            error.msg = this.langReplace(this.$t('positiveIntegersOnly'), this.$t("tables"))
                            return false;
                        } else {
                            item.isFail = false
                        }
                        return true;
                    });
                    if (error.check) {
                        resolve(error);
                    } else {
                        reject(error);
                        this.$message.error(error.msg);
                    }
                });
            },
            saveBtn() {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$refs.partyForm.validate().then((success) => {
                    if (!success) {
                        return
                    }
                    const peopleArr = JSON.parse(JSON.stringify(this.peopleArr))
                    peopleArr.map(item => {
                        item.residueTableEnable = item.residueTableEnable ? 1 : 0
                        delete item.isFail
                    })
                    let params = {
                        merchantId: this.userInfo.merchantId,
                        partyTypeList: [...peopleArr],
                    };
                    this.checkFrom()
                        .then((res) => {
                            wait_setting_party(params).then(() => {
                                this.$message.success();
                            });
                        })
                        .catch((error) => {
                            console.log("人数范围校验失败", error);
                        });
                })

            },
        },
    };
</script>

<style lang="scss" scoped>
    .scroll {
        white-space: nowrap; /* 防止文本换行 */
        overflow-x: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;
    }

    .header {
        width: 100%;

        div {
            // color: #333333;
            // font-weight: bolder;
        }
    }

    .scale {
        /*max-width: 44.14rem;*/
        display: inline-block;
        border-radius: 0.28rem;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .shrink {
        flex-shrink: 0;
    }

    .setWrp ~ .setWrp {
        margin-top: 1.42rem;
    }

    //chrome
    .font13::placeholder {
        font-size: 13px;
    }

    //Firefox
    .font13:-moz-placeholder {
        font-size: 13px;
    }

    .tableNum-input {
        width: 40px;

        .form-control {
            text-align: center;
            padding: 0 !important;
        }
    }

    .redBorder {
        border: 1px solid red;
    }
</style>
