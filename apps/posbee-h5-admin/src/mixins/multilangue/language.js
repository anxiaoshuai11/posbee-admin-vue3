/**
 *@author: K
 *@date: 2023-09-13 13:31:20
 *@description: 多语言列表同名方法
 *@param:
 */

import {
    langue_cell_create, // 创建单元格字段配置
    langue_cell_update, // 修改单元格字段
    language_colcell_remove, // 清空
    language_colcell_reset // 重置
} from '@/api/modules/language';
import { mapState, mapActions } from 'vuex';

export const languageFun = {
    data() {
        return {};
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        ...mapActions('system', ['getLanguageList']),
        // 表头
        getTableColumn() {
            this.getLanguageList(this.merchantDetail.merchantId).then((res) => {
                this.getList();
            });
        },
        //   rowId,       colId,      cellId,                    val,             invalid, keyType
        // item.keyId    header.id    item[`${header.id}_id`]   item[header.id]
        onKeyup(item, header, invalid, keyType) {
            if (invalid) {
                return;
            }
            let cellId = item[`${header.id}_id`],
                val = item[header.id];
            if (cellId) {
                //修改 单元格id
                let data = {
                    id: cellId,
                    keyId: item.keyId,
                    keyType: keyType,
                    languageId: header.id,
                    merchantId: this.merchantDetail.merchantId,
                    value: val.trim()
                };
                langue_cell_update(data).then((res) => {
                    // this.getList();
                });
            } else {
                // 新增
                let data = {
                    keyId: item.keyId,
                    keyType: keyType,
                    languageId: header.id,
                    merchantId: this.merchantDetail.merchantId,
                    value: val ?? ''
                };
                langue_cell_create(data).then((res) => {
                    // this.getList();// 新建后需刷新更新id  局部赋值
                    let obj = {
                        ...item,
                        [`${header.id}_id`]: res
                    };
                    Object.assign(item, obj);
                });
            }
        },
        grouded(arr, type) {
            let b = arr.reduce((result, item) => {
                const key = item[type];
                if (!result[key]) {
                    result[key] = [];
                }
                result[key].push(item);
                return result;
            }, []);
            return b;
        },
        handleEmpty(val, type) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmEmptyContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false });
                    let data = {
                        merchantId: this.merchantDetail.merchantId,
                        keyType: type,
                        languageId: val.id
                    };
                    language_colcell_remove(data).then((res) => {
                        this.$message.success();
                        this.getList();
                    });
                }
            });
        },
        handleReset(val, type) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.langReplace(this.$t('confirmInputContent'), val.name),
                confirmCallback: () => {
                    this.$bus.$emit('confirmModal', { visible: false });
                    let data = {
                        merchantId: this.merchantDetail.merchantId,
                        keyType: type,
                        languageId: val.id
                    };
                    language_colcell_reset(data).then((res) => {
                        this.getList();
                    });
                }
            });
        }
    }
};
