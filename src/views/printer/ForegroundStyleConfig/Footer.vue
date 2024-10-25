<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('pagefooter')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                <b-col cols="12" class="p-20 mx-0">
                    <b-form-checkbox v-model="receiptImageObj.checked">
                        <div>{{ $t('receiptImg') }}</div>
                        <div class="color999">{{ $t('pagefooterImgSize') }}</div>
                    </b-form-checkbox>
                    <b-form-textarea class="mt-20" v-model="receiptImageObj.instructions" :placeholder="$t('placeholder.receiptdes')" rows="4" maxlength="300" />
                    <PUpload class="mt-20" :limit="1" :fileList.sync="fileList" cropper folder="product" :cropperOptions="cropperOptions" />
                    <b-form-checkbox class="mt-40" v-model="bottomTextObj.checked">{{ $t('bottomCopyWriting') }}</b-form-checkbox>
                    <b-form-textarea class="mt-20" v-model="bottomTextObj.instructions" :placeholder="$t('placeholder.copyWritingContent')" rows="4" maxlength="300" />
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox class="mr-40 mt-40" value="barCode" v-model="footerChecked">{{ $t('orderBarcode') }}</b-form-checkbox>
                        <b-form-checkbox class="mr-40 mt-40" value="orderSn" v-model="footerChecked">{{ $t('orderNumber') }}</b-form-checkbox>
                        <b-form-checkbox class="mr-40 mt-40" value="payStatus" v-model="footerChecked">{{ $t('payStatus') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <!--<b-form-checkbox class="mr-40 mt-40" value="customerCopy" v-model="footerChecked">{{ $t('customerCopy') }}</b-form-checkbox>-->
                        <!--<b-form-checkbox class="mr-40 mt-40" value="merchantCopy" v-model="footerChecked">{{ $t('merchantCopy') }}</b-form-checkbox>-->
                        <b-form-checkbox class="mr-40 mt-40" value="checkOut" v-model="footerChecked">{{ $t('checkOut') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex mt-40">
                        <b-form-checkbox class="mr-20" v-if="schemeDetail.type === 2" v-model="printed.orderType">{{ $t('eatWay') }}</b-form-checkbox>
                        <b-form-checkbox v-model="printed.printerTime">{{ $t('printTime') }}</b-form-checkbox>
                        <b-form-checkbox class="ml-20" v-model="printed.printerName">{{ $t('printerName') }}</b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center pt-20">
                        <span class="mr-20">{{ $t('bottomBlank') }}</span>
                        <v-select
                            style="background-color: #ffffff"
                            class="w-160"
                            v-model="bottomBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
                        />
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
import CollapseHeader from '../components/CollapseHeader';
import { orderOptions, barCodeOptions, blankOptions } from '@/dictionary/printer';
import { mapState } from 'vuex';
export default {
    components: {
        CollapseHeader
    },
    data() {
        this.orderOptions = orderOptions;
        this.blankOptions = blankOptions;
        this.barCodeOptions = barCodeOptions;
        //默认选中的值
        this.defaultOrder = orderOptions.map((item) => item.value);
        this.defaultBarCode = barCodeOptions.map((item) => item.value);
        this.defaultFooterCheckList = ['barCode', 'orderSn', 'payStatus', 'customerCopy', 'merchantCopy', 'checkOut'];
        return {
            contraction: true,
            defaultVisible: true,
            //小票图片
            receiptImageObj: {
                checked: true,
                instructions: null,
                imageUrl: null
            },
            fileList: [],
            //底部文案
            bottomTextObj: {
                checked: true,
                instructions: null
            },
            printed: {
                //打印时间
                printerTime: true,
                //打印机名称
                printerName: true,
                //就餐方式
                orderType: true
            },
            // 底部相关控制
            footerChecked: [],
            //底部留白
            bottomBlank: this.blankOptions[0],
            cropperOptions: {
                fixed: false,
                fixedNumber: [1, 1]
            }
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeDetail'])
    },
    watch: {
        schemeDetail(newVal) {
            if (!newVal.ticketConfig) {
                return;
            }
            const { ticketConfig } = newVal;
            if (ticketConfig.footer) {
                const { footer } = ticketConfig;
                this.receiptImageObj = {
                    checked: footer.ticketImage,
                    instructions: footer.imageInstructions,
                    imageUrl: footer.imageUrl
                };
                if (footer.imageUrl) {
                    this.fileList = [{ name: '', url: footer.imageUrl }];
                }
                this.bottomTextObj = {
                    checked: footer.bottomText,
                    instructions: footer.bottomTextInstructions
                };
                let orderType = false;
                if (newVal.type === 2 && footer.orderType) {
                    orderType = footer.orderType;
                }
                this.printed = {
                    //打印时间
                    printerTime: footer.printerTime,
                    //打印机名称
                    printerName: footer.printerName,
                    //就餐方式
                    orderType
                };
                this.bottomBlank = this.blankOptions.find((item) => item.value === footer.bottomBlank);
            }
            //判断是否需要折叠
            const { receiptImageObj, bottomTextObj, printed } = this;
            let visible = true;
            if (newVal.type === 1) {
                this.footerChecked = JSON.parse(JSON.stringify(this.defaultFooterCheckList));
                if (printed.printerName || printed.printerTime) {
                    visible = false;
                }
            } else {
                for (let key in printed) {
                    if (printed[key]) {
                        visible = false;
                    }
                }
            }

            if (!receiptImageObj.checked && !bottomTextObj.checked && visible) {
                this.contraction = false;
                this.defaultVisible = false;
            }
            //20241025隐藏商家联和顾客联需求
            //顾客联
            // if (ticketConfig.footer?.customerCopy) {
            //     if (!this.footerChecked.includes('customerCopy')) {
            //         this.footerChecked?.push('customerCopy');
            //     }
            // } else {
            //     this.footerChecked = this.footerChecked.filter((val) => val !== 'customerCopy');
            // }
            //商家连
            // if (ticketConfig.footer?.merchantCopy) {
            //     if (!this.footerChecked.includes('merchantCopy')) {
            //         this.footerChecked.push('merchantCopy');
            //     }
            // } else {
            //     this.footerChecked = this.footerChecked.filter((val) => val !== 'merchantCopy');
            // }
            if (ticketConfig.footer?.checkOut) {
                if (!this.footerChecked.includes('checkOut')) {
                    this.footerChecked.push('checkOut');
                }
            } else {
                this.footerChecked = this.footerChecked.filter((val) => val !== 'checkOut');
            }
            //条形码数据
            if (ticketConfig.footer?.barCode) {
                if (!this.footerChecked.includes('barCode')) {
                    this.footerChecked.push('barCode');
                }
            } else {
                this.footerChecked = this.footerChecked.filter((val) => val !== 'barCode');
            }
            //订单号
            if (ticketConfig.footer?.orderSn) {
                if (!this.footerChecked.includes('orderSn')) {
                    this.footerChecked.push('orderSn');
                }
            } else {
                this.footerChecked = this.footerChecked.filter((val) => val !== 'orderSn');
            }
            if (ticketConfig.pay?.payStatus) {
                if (!this.footerChecked.includes('payStatus')) {
                    this.footerChecked.push('payStatus');
                }
            } else {
                this.footerChecked = this.footerChecked.filter((val) => val !== 'payStatus');
            }
        },
        footerChecked(newVal) {
            //将页脚选项配置分发到各个模块
            this.defaultFooterCheckList.map((key) => {
                if (['payStatus'].includes(key)) {
                    this.$bus.$emit('updateTicketConfig', 'pay', {
                        [key]: newVal.includes(key)
                    });
                } else if (['customerCopy', 'merchantCopy', 'barCode', 'orderSn', 'checkOut'].includes(key)) {
                    this.$bus.$emit('updateTicketConfig', 'footer', {
                        [key]: newVal.includes(key)
                    });
                }
            });
        },
        fileList(newVal) {
            this.receiptImageObj.imageUrl = newVal.length ? newVal[0].url : '';
        },
        receiptImageObj: {
            handler(newVal) {
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    ticketImage: newVal.checked,
                    imageUrl: newVal.imageUrl,
                    imageInstructions: newVal.instructions
                });
            },
            deep: true
        },
        bottomTextObj: {
            handler(newVal) {
                this.$bus.$emit('updateTicketConfig', 'footer', {
                    bottomText: newVal.checked,
                    bottomTextInstructions: newVal.instructions
                });
            },
            deep: true
        },
        printed: {
            handler(newVal) {
                let footer = {
                    printerTime: newVal.printerTime,
                    printerName: newVal.printerName,
                    orderType: newVal.orderType
                };
                //前台
                if (this.schemeDetail.type === 1) {
                    footer.orderType = false;
                }
                this.$bus.$emit('updateTicketConfig', 'footer', footer);

                let extendJson = this.submitParams?.extendJson || {};
                extendJson.printed = newVal;
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                });
            },
            deep: true
        },
        bottomBlank(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                bottomBlank: newVal.value
            });
        }
    },
    methods: {
        visibleChange(val) {
            this.contraction = val;
        }
    }
};
</script>

<style></style>
