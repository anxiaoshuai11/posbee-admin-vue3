<template>
  <Modal
    v-model="visible"
    title="添加口味加料库"
    no-close-on-backdrop
    size="lg"
    confirm-text="添加"
    @confirm="submitFun"
    @cancel="visible = false"
  >
    <validation-observer ref="chargingRules" tag="form">
      <b-row class=" mt-40 p-0 mx-40">
        <b-col lg="12" md="12" sm="12" class="p-0">
          <b-form-group label="口味加料库名称" class="w-100 p-0">
            <b-row class="p-0 m-0">
              <b-col lg="6" md="6" sm="12" class="p-0">
                <validation-provider
                  #default="{ errors }"
                  name="口味加料库名称"
                  rules="required"
                >
                  <b-form-input v-model="name" placeholder="请输入口味加料库名称"/>
                  <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
              </b-col>
              <b-col lg="4" md="6" sm="6" class="ml-16">
                <b-button
                  v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                  variant="primary"
                  class="px-34"
                >
                  查询
                </b-button>
                <b-button
                  class="cancel-btn ml-20 px-34"
                  variant="outline-primary">
                  重置
                </b-button>
              </b-col>
            </b-row>
          </b-form-group>
        </b-col>
      </b-row>
      <b-row class="mb-20 mt-32 mx-40">
        <b-col class="p-0">选择口味加料库</b-col>
      </b-row>
      <b-row class="mx-40">
        <b-col lg="12" md="12" sm="12" class="p-0">
          <b-table
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            no-sort-reset
            hover
            :empty-text="$t('tableNoData')"
          >
            <template #cell(check)="{item}">
              <b-form-checkbox-group v-model="selectedArr">
                <b-form-checkbox :value="item.id"></b-form-checkbox>
              </b-form-checkbox-group>
            </template>
          </b-table>
        </b-col>
      </b-row>
    </validation-observer>
  </Modal>
</template>

<script>

  export default {
    data() {
      this.tableColumns = [
        {key: 'check', label: ''},
        {key: 'name', label: '口味加料库名称'},
        {key: 'option', label: '口味加料库选项'},
      ]
      return {
        visible: false,
        tableData: [
          {id: 1, name: '1111', option: 'sfdsfsf'}
        ],
        selectedArr: [],
        name: ''
      }
    },
    methods: {
      submitFun() {
        this.$refs.chargingRules.validate().then((success) => {
          if(!success) {
            return
          }
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
