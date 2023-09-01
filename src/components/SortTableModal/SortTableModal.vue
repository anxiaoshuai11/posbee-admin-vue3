<template>
    <Modal
        v-model="value"
        :title="title"
        size="md"
        @confirm="modalConfirmFun"
        @cancel="$emit('input', false)"
    >
        <b-row class="my-32">
            <b-col lg="10" md="10" sm="12" class="mx-auto">

                <slot name="description"></slot>

                <vue-perfect-scrollbar
                    :settings="{maxScrollbarLength: 150}"
                    class="h-24vh"
                >
                    <b-table
                        ref="dragTable"
                        class="position-relative sort-table-class"
                        :items="sortList"
                        responsive="lg"
                        :fields="columns"
                        show-empty
                        primary-key="sort"
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{item}">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                        </template>
                    </b-table>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import draggable from 'vuedraggable'
    import {sortTable} from '@/mixins/sortTable'

    export default {
        components: {
            draggable
        },
        props: {
            columns: {
                type: Array,
                default: () => []
            },
            tableData: {
                type: Array,
                default: () => []
            },
            title: {
                type: String,
                default: ''
            },
            value: {
                type: Boolean,
                default: false
            }
        },
        mixins: [sortTable],
        data() {
            return {
                sortColumns: [],
                sortList: [],
            }
        },
        watch: {
            columns: {
                handler(newVal) {
                    this.sortColumns = [{key: 'sort', label: ''}, ...newVal]
                },
                immediate: true
            },
            tableData: {
                handler(newVal) {
                    this.sortList = JSON.parse(JSON.stringify(newVal)).map((item, sort) => {
                        return {
                            ...item,
                            sort
                        }
                    })
                    if (this.value) {
                        this.initSort(this.$refs.dragTable)
                    }
                },
                immediate: true
            }
        },
        methods: {
            modalConfirmFun(val) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$emit('confirm', this.sortList, val)
            }
        }
    }

</script>

<style lang="scss">
    .h-24vh {
        height: 60vh;
    }

    .sort-table-class {
        [aria-label="Sort"] {
            width: 70px;
        }
    }
</style>
