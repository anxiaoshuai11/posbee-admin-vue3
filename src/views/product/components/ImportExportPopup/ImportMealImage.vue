<template>
  <section>
    <div class="d-flex flex-column justify-content-center mt-20vh" v-if="step === 1">
      <PDragUpload
        class="m-auto"
        ref="fileUpload"
        type="image"
        folder="product"
        @upload="uploadFileFun"
        needLocalUrl
        :fileList.sync="fileList">
      </PDragUpload>
      <div class="d-flex justify-content-center color999 mt-20">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
    </div>
    <b-row v-if="step === 2" class="d-flex justify-content-center mt-40">
      <b-col lg="11" md="12" sm="12">
        <b-row>
          <b-col class="d-flex align-items-center">
            <div class="font-weight-bolder">导入餐品图片：{{tableData.length}}</div>
            <b-badge variant="light-success ml-20">已匹配：{{match.already}}</b-badge>
            <b-badge variant="light-danger ml-20">未匹配：{{match.unmatched}}</b-badge>
          </b-col>
          <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
            <b-button class="cancel-btn position-relative" target="continue-upload-img" variant="outline-primary">
              <feather-icon icon="PlusIcon" size="14"/>
              <span class="ml-8">继续上传</span>
              <b-form-file
                id="continue-upload-img"
                class="file-btn"
                v-model="file"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/bmp"
                plain
              />
            </b-button>
          </b-col>
        </b-row>
        <b-row class="mt-40">
          <b-col>
            <b-form-radio-group v-model="importType" :options="modeOptions"/>
            <div class="mt-12 text-danger">{{typeRemark}}</div>
          </b-col>
        </b-row>
        <b-row style="height: 40vh" class="mt-40">
          <b-col>
            <b-table
              :items="tableData"
              responsive="lg"
              :fields="tableColumns"
              show-empty
              primary-key="id"
              no-sort-reset
              hover
              no-local-sorting
              sticky-header="40vh"
              :empty-text="$t('tableNoData')"
            >
              <template v-slot:head(check)="{item}">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange">
                </b-form-checkbox>
              </template>
              <template #cell(check)="{item}">
                <b-form-checkbox-group v-model="tableChecked">
                  <b-form-checkbox :disabled="item.disabled" :value="item.index"></b-form-checkbox>
                </b-form-checkbox-group>
              </template>
              <template #cell(imageUrl)="{item}">
                <b-img width="50px" :src="item.imageUrl" alt=""/>
              </template>
              <template #cell(name)="{item}">
                <b-form-input v-model="item.name" :disabled="item.disabled" placeholder="请输入口味加料库名称"/>
              </template>
              <template #cell(assMeal)="{item}">
                <div>{{item.assMeal || '—'}}</div>
                <div class="color999" v-if="item.assMeal">匹配到 {{item.ids.length}} 个同名餐品</div>
              </template>
            </b-table>
          </b-col>
        </b-row>
        <div class="d-flex justify-content-center mt-40">
          <SubmitButton style="min-width: 160px;" :loading="submitLoading" text="导入" @click="importBatchFun"/>
        </div>
      </b-col>
    </b-row>
  </section>
</template>

<script>
  import {common_upload} from '@/api/modules/upload'
  import {mapState} from 'vuex'
  import {
    meal_image_import_list,
    meal_image_import_batch
  } from '@/api/modules/product'

  export default {
    data() {
      this.modeOptions = [
        { text: '跳过已存在图片的餐品', value: 1 },
        { text: '更新已存在图片的餐品', value: 2 },
      ]
      this.tableColumns = [
        {key: 'check', label: ''},
        {key: 'imageUrl', label: '图片'},
        {key: 'name', label: '名称'},
        {key: 'assMeal', label: '关联餐品'},
        {key: 'importState', label: '导入状态'},
      ]
      return {
        fileList: [],
        step: 2,
        tableChecked: [],
        importType: 1,
        tableData: [
          // {
          //   name: '121212',
          //   imageUrl: 'https://s3.us-east-2.amazonaws.com/www.posbee.com/1683314097556823078.png',
          //
          // }
        ],
        //匹配状态
        match: {
          already: 0,
          unmatched: 0
        },
        file: null,
        submitLoading: false
      }
    },
    computed: {
      ...mapState('user', ['merchantDetail']),
      //可以选择的数组
      canCheckArr() {
        return this.tableData.filter(item => !item.disabled)
      },
      isCheckAll: {
        get() {
          const {canCheckArr, tableChecked} = this
          return canCheckArr.length && tableChecked.length === canCheckArr?.length
        },
        set(val) {
          if (val) {
            this.tableChecked = this.canCheckArr.map(item => {
              return item.index
            })
          }
        }
      },
      typeRemark() {
        return this.importType === 2 ? '*如果餐品已经存在图片，则导入后图片将会替换为最新的图片。' : '*如果餐品已经存在图片，则导入后图片不会进行替换。'
      }
    },
    watch: {
      file(newVal) {
        const reader = new FileReader()
        reader.readAsDataURL(newVal)
        reader.onloadend = () => {

          this.uploadFileFun({
            name: newVal.name,
            base64Url: reader.result,
            file: newVal
          })
        }
      }
    },
    methods: {
      checkAllChange(val) {
        //取消全选的时候清除tableChecked
        if (!val) {
          this.tableChecked = []
        }
      },
      uploadFileFun(val) {
        this.step = 2
        let imgName = val.name.split('.')[0]
        meal_image_import_list({
          mealName: imgName,
          merchantId: this.merchantDetail.merchantId
        }).then(res => {
          this.step = 2
          let index = this.tableData.length

          let obj = {
            index,
            name: imgName,
            imageUrl: val.base64Url,
            ids: res.ids || [],
            disabled: false,
            file: val.file
          }
          if(res.ids?.length) {
            this.match.already += 1
            obj.assMeal = imgName
            this.tableChecked.push(index)
          }else {
            obj.assMeal = ''
            obj.importState = '未找到对应的餐品'
            obj.disabled = true
            this.match.unmatched += 1
          }
          this.tableData.push(obj)
        })
      },
      importBatchFun() {
        if(!this.tableChecked){
          return
        }
        this.submitLoading = true
        let importList = this.tableChecked.map(ind => {
          return this.tableData.find(item => item.index === ind)
        })
        let proArr = []
        importList.map(item => {
          proArr.push(new Promise((resolve, reject) => {
            common_upload(item.file, 'product').then(res => {
              resolve({
                imageUrl: res.Location,
                mealIds: item.ids
              })
            }).catch(err => {
              reject(err)
            })
          }))
        })
        Promise.all(proArr).then(list => {
          meal_image_import_batch({
            importList: list,
            //导入方式: 1:跳过已存在图片的餐品 2:更新已存在图片的餐品
            type: this.importType,
            merchantId: this.merchantDetail.merchantId
          }).then(res => {
            this.$message.success('导入处理成功')
            this.submitLoading = false
            this.setImportState(importList)
          }).catch(err => {
            this.submitLoading = false
          })
        })
      },
      //标记导入的状态
      setImportState(list) {
        this.tableData = this.tableData.map(item => {
          let obj = list.find(val => val.index === item.index)
          if(obj){
            item.importState = '处理成功'
            item.disabled = true
            this.tableChecked = this.tableChecked.filter(ind => ind !== item.index)
          }
          return item
        })
      }
    }
  }

</script>

<style lang="scss" scoped>
  .file-btn{
    width: 120px;
    height: 40px;
    position: absolute;
    top: 0;
    left: 0;
    opacity: 0;
  }
  .mt-20vh{
    margin-top: 20vh;
  }
</style>
