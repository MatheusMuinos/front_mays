/**
 * Página Products
 * Lista de todos os produtos com filtros
 */

import React, { useState, useEffect } from "react";
import {
  ProductCard,
  LoadingContainer,
  ErrorMessage,
  EmptyState,
} from "@components/index";
import { productService } from "@services/api";
import { useFetch, usePagination, usePageMeta, useStoreInfo } from "@hooks/index";
import { useAppContext } from "@context/AppContext";
import type { Product } from "@/types";

export const Products: React.FC = () => {
  const { addToCart } = useAppContext();
  const { categories } = useStoreInfo();
  usePageMeta("Catálogo", "Buquês, arranjos, plantas e cestas. Escolha suas flores e solicite o pedido online.");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: products, loading, error, execute } = useFetch<Product[]>([]);
  const { currentPage, totalPages, goToPage, startIndex, endIndex } = usePagination(
    products?.length || 0,
    12
  );

  useEffect(() => {
    const filters = {
      ...(selectedCategory && { category: selectedCategory }),
      ...(debouncedSearch && { search: debouncedSearch }),
    };
    execute(() => productService.getAll(filters));
  }, [selectedCategory, debouncedSearch, execute]);

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
  };


  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="section-title">Catálogo</h1>

      {/* Filtros */}
      <div className="shop-panel mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Busca */}
          <div>
            <label htmlFor="catalog-search" className="block text-sm font-semibold text-gray-900 mb-2">
              Buscar
            </label>
            <input
              type="search"
              id="catalog-search"
              placeholder="Nome do produto..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                goToPage(1);
              }}
              className="input-field"
            />
          </div>

          {/* Categoria */}
          <div>
            <label htmlFor="catalog-category" className="block text-sm font-semibold text-gray-900 mb-2">
              Categoria
            </label>
            <select
              id="catalog-category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                goToPage(1);
              }}
              className="input-field"
            >
              <option value="">Todas as categorias</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          {/* Limpar Filtros */}
          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedCategory("");
                setSearchTerm("");
                goToPage(1);
              }}
              className="w-full border border-gray-300 px-4 py-2 rounded-full hover:bg-pink-50 transition-colors font-semibold"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Produtos */}
      <LoadingContainer isLoading={loading}>
        {error ? (
          <ErrorMessage message={error} />
        ) : products && products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {products.slice(startIndex, endIndex).map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>

            {/* Paginação */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  ← Anterior
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      aria-current={currentPage === page ? "page" : undefined}
                      onClick={() => goToPage(page)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        currentPage === page
                          ? "bg-pink-500 text-white"
                          : "border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  Próximo →
                </button>
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon="🔍"
            title="Nenhum produto encontrado"
            description="Tente alterar seus filtros ou volte mais tarde"
            action={{
              label: "Limpar Filtros",
              onClick: () => {
                setSelectedCategory("");
                setSearchTerm("");
              },
            }}
          />
        )}
      </LoadingContainer>
    </div>
  );
};

export default Products;

